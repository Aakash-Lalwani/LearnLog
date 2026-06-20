package com.learnlog.service;

import com.learnlog.entity.AiReport;
import com.learnlog.entity.Course;
import com.learnlog.entity.StudySession;
import com.learnlog.entity.User;
import com.learnlog.enums.NotificationType;
import com.learnlog.exception.CustomException;
import com.learnlog.repository.AiReportRepository;
import com.learnlog.repository.CourseRepository;
import com.learnlog.repository.StudySessionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.temporal.TemporalAdjusters;
import java.util.*;

@Service
public class AiReportService {

    private static final Logger logger = LoggerFactory.getLogger(AiReportService.class);
    
    private final AiReportRepository reportRepository;
    private final CourseRepository courseRepository;
    private final StudySessionRepository sessionRepository;
    private final UserService userService;
    private final NotificationService notificationService;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${app.ai-service.url:http://localhost:8000}")
    private String aiServiceUrl;

    public AiReportService(
            AiReportRepository reportRepository,
            CourseRepository courseRepository,
            StudySessionRepository sessionRepository,
            UserService userService,
            NotificationService notificationService
    ) {
        this.reportRepository = reportRepository;
        this.courseRepository = courseRepository;
        this.sessionRepository = sessionRepository;
        this.userService = userService;
        this.notificationService = notificationService;
    }

    public List<AiReport> getMyReports() {
        User user = userService.getCurrentUserEntity();
        return reportRepository.findByUserIdOrderByGeneratedAtDesc(user.getId());
    }

    public Optional<AiReport> getLatestReport() {
        User user = userService.getCurrentUserEntity();
        return reportRepository.findFirstByUserIdOrderByGeneratedAtDesc(user.getId());
    }

    public AiReport getReportById(UUID reportId) {
        User user = userService.getCurrentUserEntity();
        return reportRepository.findByIdAndUserId(reportId, user.getId())
                .orElseThrow(() -> new CustomException("Report not found or access denied", HttpStatus.NOT_FOUND));
    }

    @Transactional
    public AiReport generateReport() {
        User user = userService.getCurrentUserEntity();
        UUID userId = user.getId();

        // 1. Fetch data
        List<Course> courses = courseRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<StudySession> sessions = sessionRepository.findByUserIdOrderBySessionDateDescLoggedAtDesc(userId);

        if (courses.isEmpty()) {
            throw new CustomException("Cannot generate report: You have no courses enrolled.", HttpStatus.BAD_REQUEST);
        }

        // 2. Package payloads
        Map<String, Object> requestPayload = new HashMap<>();
        
        List<Map<String, Object>> sessionsPayload = new ArrayList<>();
        for (StudySession s : sessions) {
            Map<String, Object> sMap = new HashMap<>();
            sMap.put("id", s.getId().toString());
            sMap.put("courseId", s.getCourse().getId().toString());
            sMap.put("courseName", s.getCourse().getName());
            sMap.put("topic", s.getTopic());
            sMap.put("durationMins", s.getDurationMins());
            sMap.put("mood", s.getMood().name());
            sMap.put("understanding", s.getUnderstanding() != null ? s.getUnderstanding() : 5);
            sMap.put("sessionDate", s.getSessionDate().toString());
            sMap.put("sessionTime", s.getSessionTime() != null ? s.getSessionTime().toString() : null);
            sessionsPayload.add(sMap);
        }
        
        List<Map<String, Object>> coursesPayload = new ArrayList<>();
        for (Course c : courses) {
            Map<String, Object> cMap = new HashMap<>();
            cMap.put("id", c.getId().toString());
            cMap.put("name", c.getName());
            cMap.put("status", c.getStatus().name());
            cMap.put("enrollmentReason", c.getEnrollmentReason().name());
            coursesPayload.add(cMap);
        }

        requestPayload.put("sessions", sessionsPayload);
        requestPayload.put("courses", coursesPayload);

        // 3. Invoke Microservice
        String url = aiServiceUrl + "/analyze";
        Map<String, Object> aiResponse;
        try {
            HttpEntity<Map<String, Object>> requestEntity = new HttpEntity<>(requestPayload);
            ResponseEntity<Map> responseEntity = restTemplate.postForEntity(url, requestEntity, Map.class);
            aiResponse = responseEntity.getBody();
        } catch (ResourceAccessException e) {
            logger.error("AI microservice connection timed out / refused. Url: {}", url);
            throw new CustomException("AI behavior engine microservice is currently offline. Please try again later.", HttpStatus.SERVICE_UNAVAILABLE);
        } catch (Exception e) {
            logger.error("AI microservice execution failure: {}", e.getMessage());
            throw new CustomException("Failed to analyze behavior data: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }

        if (aiResponse == null || aiResponse.isEmpty()) {
            throw new CustomException("Empty response received from AI behavior engine.", HttpStatus.INTERNAL_SERVER_ERROR);
        }

        // 4. Extract parameters
        Integer focusScore = (Integer) aiResponse.get("focus_score");
        Integer disciplineScore = (Integer) aiResponse.get("discipline_score");
        String burnoutRisk = (String) aiResponse.get("burnout_risk");
        String bestTimeSlot = (String) aiResponse.get("best_time_slot");
        String mostAvoided = (String) aiResponse.get("most_avoided");

        // Collect other metrics into the insights JSON map
        Map<String, Object> insightsJson = new LinkedHashMap<>();
        insightsJson.put("trendInUnderstanding", aiResponse.get("trend_in_understanding"));
        insightsJson.put("moodPatternSummary", aiResponse.get("mood_pattern_summary"));
        insightsJson.put("recommendations", aiResponse.get("recommendations"));
        insightsJson.put("insightOfTheWeek", aiResponse.get("insight_of_the_week"));

        // Week start date (Monday of current week)
        LocalDate weekStart = LocalDate.now().with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY));

        // 5. Commit report to database
        AiReport report = AiReport.builder()
                .user(user)
                .reportType("WEEKLY")
                .weekStart(weekStart)
                .focusScore(focusScore != null ? focusScore : 0)
                .disciplineScore(disciplineScore != null ? disciplineScore : 0)
                .burnoutRisk(burnoutRisk != null ? burnoutRisk : "Low")
                .bestTimeSlot(bestTimeSlot != null ? bestTimeSlot : "Afternoon")
                .mostAvoided(mostAvoided != null ? mostAvoided : "None")
                .insightsJson(insightsJson)
                .build();

        AiReport saved = reportRepository.save(report);

        // Trigger notifications
        notificationService.createNotification(user, NotificationType.REPORT_READY, 
                "Your weekly study behavior report is ready! View your dashboard to discover consistency and focus analysis.");

        if ("High".equalsIgnoreCase(saved.getBurnoutRisk())) {
            notificationService.createNotification(user, NotificationType.BURNOUT, 
                    "Warning: High Burnout Risk detected. Your mood and understanding trends indicate fatigue. Consider taking a rest day or scheduling shorter study blocks.");
        }

        return saved;
    }
}
