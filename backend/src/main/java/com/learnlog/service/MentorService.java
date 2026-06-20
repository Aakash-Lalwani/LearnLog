package com.learnlog.service;

import com.learnlog.dto.*;
import com.learnlog.entity.*;
import com.learnlog.enums.CourseStatus;
import com.learnlog.exception.CustomException;
import com.learnlog.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class MentorService {

    private final MentorStudentRepository mentorStudentRepository;
    private final MentorCommentRepository mentorCommentRepository;
    private final UserRepository userRepository;
    private final CourseRepository courseRepository;
    private final StudySessionRepository studySessionRepository;
    private final AiReportRepository aiReportRepository;

    public MentorService(
            MentorStudentRepository mentorStudentRepository,
            MentorCommentRepository mentorCommentRepository,
            UserRepository userRepository,
            CourseRepository courseRepository,
            StudySessionRepository studySessionRepository,
            AiReportRepository aiReportRepository
    ) {
        this.mentorStudentRepository = mentorStudentRepository;
        this.mentorCommentRepository = mentorCommentRepository;
        this.userRepository = userRepository;
        this.courseRepository = courseRepository;
        this.studySessionRepository = studySessionRepository;
        this.aiReportRepository = aiReportRepository;
    }

    /**
     * Method 1: getLinkedStudents(mentorId)
     * Fetches linked students and computes overall session statistics.
     */
    public List<MentorStudentResponse> getLinkedStudents(UUID mentorId) {
        List<MentorStudent> links = mentorStudentRepository.findAllByIdMentorId(mentorId);

        return links.stream().map(link -> {
            User student = link.getStudent();
            UUID studentId = student.getId();

            List<StudySession> sessions = studySessionRepository.findByUserIdOrderBySessionDateDescLoggedAtDesc(studentId);

            int totalSessions = sessions.size();
            double avgUnderstanding = sessions.isEmpty() ? 0.0 :
                    sessions.stream()
                            .filter(s -> s.getUnderstanding() != null)
                            .mapToInt(StudySession::getUnderstanding)
                            .average()
                            .orElse(0.0);
            avgUnderstanding = Math.round(avgUnderstanding * 10.0) / 10.0;

            int currentStreak = calculateStreak(sessions);

            return MentorStudentResponse.builder()
                    .studentId(studentId)
                    .name(student.getName())
                    .email(student.getEmail())
                    .stream(student.getStream())
                    .year(student.getYear())
                    .college(student.getCollege())
                    .linkedAt(link.getLinkedAt())
                    .totalSessions(totalSessions)
                    .avgUnderstanding(avgUnderstanding)
                    .currentStreak(currentStreak)
                    .build();
        }).collect(Collectors.toList());
    }

    /**
     * Method 2: getStudentJournal(mentorId, studentId)
     * Checks association and aggregates courses, sessions, comments, and reports in a read-only snapshot.
     */
    public StudentJournalResponse getStudentJournal(UUID mentorId, UUID studentId) {
        // STEP 1: Authorization check
        if (!mentorStudentRepository.existsByIdMentorIdAndIdStudentId(mentorId, studentId)) {
            throw new CustomException("You are not linked to this student", HttpStatus.FORBIDDEN);
        }

        // STEP 2: Fetch student details
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new CustomException("Student not found", HttpStatus.NOT_FOUND));

        // STEP 3: Fetch active and completed courses
        List<Course> courses = courseRepository.findByUserIdOrderByCreatedAtDesc(studentId);

        List<StudentJournalResponse.CourseSnapshot> courseSnapshots = courses.stream()
                .map(c -> StudentJournalResponse.CourseSnapshot.builder()
                        .id(c.getId())
                        .name(c.getName())
                        .platform(c.getPlatform())
                        .enrollmentReason(c.getEnrollmentReason())
                        .status(c.getStatus())
                        .startDate(c.getStartDate())
                        .expectedOutcome(c.getExpectedOutcome())
                        .build())
                .collect(Collectors.toList());

        // STEP 4: Fetch latest 20 study sessions ordered by session_date DESC
        List<StudySession> sessions = studySessionRepository.findByUserIdOrderBySessionDateDescLoggedAtDesc(studentId);
        List<StudentJournalResponse.SessionSnapshot> sessionSnapshots = sessions.stream()
                .limit(20)
                .map(s -> StudentJournalResponse.SessionSnapshot.builder()
                        .id(s.getId())
                        .topic(s.getTopic())
                        .durationMins(s.getDurationMins())
                        .mood(s.getMood().name())
                        .understanding(s.getUnderstanding())
                        .notes(s.getNotes())
                        .sessionDate(s.getSessionDate())
                        .build())
                .collect(Collectors.toList());

        // STEP 5: Fetch latest AI report (null-safe)
        Optional<AiReport> reportOpt = aiReportRepository.findFirstByUserIdOrderByGeneratedAtDesc(studentId);
        StudentJournalResponse.AiReportSummary reportSummary = null;

        if (reportOpt.isPresent()) {
            AiReport report = reportOpt.get();
            List<String> bullets = new ArrayList<>();
            if (report.getInsightsJson() != null && report.getInsightsJson().get("recommendations") instanceof List) {
                try {
                    List<?> rawList = (List<?>) report.getInsightsJson().get("recommendations");
                    for (Object obj : rawList) {
                        bullets.add(String.valueOf(obj));
                    }
                } catch (Exception e) {
                    // Fail gracefully
                }
            } else if (report.getInsightsJson() != null && report.getInsightsJson().get("recommendations") instanceof String) {
                bullets.add((String) report.getInsightsJson().get("recommendations"));
            }

            reportSummary = StudentJournalResponse.AiReportSummary.builder()
                    .focusScore(report.getFocusScore())
                    .disciplineScore(report.getDisciplineScore())
                    .burnoutRisk(report.getBurnoutRisk())
                    .bestTimeSlot(report.getBestTimeSlot())
                    .mostAvoided(report.getMostAvoided())
                    .insightBullets(bullets)
                    .generatedAt(report.getGeneratedAt())
                    .build();
        }

        // STEP 6: Fetch all comments
        List<MentorComment> comments = mentorCommentRepository.findAllByStudentIdOrderByCreatedAtDesc(studentId);
        List<MentorCommentResponse> commentResponses = comments.stream()
                .map(c -> MentorCommentResponse.builder()
                        .id(c.getId())
                        .mentorId(c.getMentorId())
                        .studentId(c.getStudentId())
                        .message(c.getMessage())
                        .createdAt(c.getCreatedAt())
                        .build())
                .collect(Collectors.toList());

        // STEP 7: Build response
        return StudentJournalResponse.builder()
                .profile(StudentJournalResponse.StudentProfile.builder()
                        .name(student.getName())
                        .email(student.getEmail())
                        .stream(student.getStream())
                        .year(student.getYear())
                        .college(student.getCollege())
                        .build())
                .courses(courseSnapshots)
                .recentSessions(sessionSnapshots)
                .latestReport(reportSummary)
                .comments(commentResponses)
                .build();
    }

    /**
     * Method 3: addComment(mentorId, studentId, request)
     * Adds mentor feedback comment if authorization check passes.
     */
    @Transactional
    public MentorCommentResponse addComment(UUID mentorId, UUID studentId, MentorCommentRequest request) {
        // STEP 1: Authorization check
        if (!mentorStudentRepository.existsByIdMentorIdAndIdStudentId(mentorId, studentId)) {
            throw new CustomException("You are not linked to this student", HttpStatus.FORBIDDEN);
        }

        // STEP 2: Save comment
        MentorComment comment = MentorComment.builder()
                .mentorId(mentorId)
                .studentId(studentId)
                .message(request.getMessage())
                .build();

        MentorComment saved = mentorCommentRepository.save(comment);

        // STEP 3: Map and return response
        return MentorCommentResponse.builder()
                .id(saved.getId())
                .mentorId(saved.getMentorId())
                .studentId(saved.getStudentId())
                .message(saved.getMessage())
                .createdAt(saved.getCreatedAt())
                .build();
    }

    /**
     * Method 4: deleteComment(mentorId, commentId)
     * Deletes comment if comment exists and belongs to the authenticated mentor.
     */
    @Transactional
    public void deleteComment(UUID mentorId, UUID commentId) {
        // STEP 1: Verify ownership
        MentorComment comment = mentorCommentRepository.findByIdAndMentorId(commentId, mentorId)
                .orElseThrow(() -> new CustomException("You can only delete your own comments", HttpStatus.FORBIDDEN));

        // STEP 2: Delete
        mentorCommentRepository.delete(comment);
    }

    private int calculateStreak(List<StudySession> sessions) {
        if (sessions.isEmpty()) {
            return 0;
        }

        Set<LocalDate> distinctDates = sessions.stream()
                .map(StudySession::getSessionDate)
                .collect(Collectors.toCollection(() -> new TreeSet<LocalDate>(Comparator.reverseOrder())));

        LocalDate today = LocalDate.now();
        LocalDate yesterday = today.minusDays(1);

        LocalDate checkStart;
        if (distinctDates.contains(today)) {
            checkStart = today;
        } else if (distinctDates.contains(yesterday)) {
            checkStart = yesterday;
        } else {
            return 0; // Streak broken
        }

        int streak = 0;
        LocalDate checkDate = checkStart;
        while (distinctDates.contains(checkDate)) {
            streak++;
            checkDate = checkDate.minusDays(1);
        }

        return streak;
    }
}
