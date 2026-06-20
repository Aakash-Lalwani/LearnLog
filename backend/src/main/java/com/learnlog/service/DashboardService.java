package com.learnlog.service;

import com.learnlog.dto.*;
import com.learnlog.entity.Course;
import com.learnlog.entity.StudySession;
import com.learnlog.entity.User;
import com.learnlog.enums.CourseStatus;
import com.learnlog.enums.Mood;
import com.learnlog.repository.CourseRepository;
import com.learnlog.repository.StudySessionRepository;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    private final CourseRepository courseRepository;
    private final StudySessionRepository sessionRepository;
    private final UserService userService;

    public DashboardService(
            CourseRepository courseRepository,
            StudySessionRepository sessionRepository,
            UserService userService
    ) {
        this.courseRepository = courseRepository;
        this.sessionRepository = sessionRepository;
        this.userService = userService;
    }

    public DashboardResponse getDashboardData() {
        User user = userService.getCurrentUserEntity();
        UUID userId = user.getId();

        // 1. Fetch all raw data
        List<Course> courses = courseRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<StudySession> sessions = sessionRepository.findByUserIdOrderBySessionDateDescLoggedAtDesc(userId);

        // 2. Count courses by status
        long activeCourses = courses.stream().filter(c -> c.getStatus() == CourseStatus.ACTIVE).count();
        long completedCourses = courses.stream().filter(c -> c.getStatus() == CourseStatus.COMPLETED).count();

        // 3. Compute Streak
        int currentStreak = calculateStreak(sessions);

        // 4. Time thresholds for the week (last 7 days)
        LocalDate today = LocalDate.now();
        LocalDate sevenDaysAgo = today.minusDays(6);

        long sessionsThisWeek = sessions.stream()
                .filter(s -> !s.getSessionDate().isBefore(sevenDaysAgo) && !s.getSessionDate().isAfter(today))
                .count();

        long studyMinutesThisWeek = sessions.stream()
                .filter(s -> !s.getSessionDate().isBefore(sevenDaysAgo) && !s.getSessionDate().isAfter(today))
                .mapToLong(StudySession::getDurationMins)
                .sum();

        // 5. Avg Understanding
        double avgUnderstanding = sessions.isEmpty() ? 0.0 : 
                sessions.stream()
                        .filter(s -> s.getUnderstanding() != null)
                        .mapToInt(StudySession::getUnderstanding)
                        .average()
                        .orElse(0.0);
        
        // Round to 1 decimal place
        avgUnderstanding = Math.round(avgUnderstanding * 10.0) / 10.0;

        // 6. Mood distribution
        Map<String, Long> moodDist = new LinkedHashMap<>();
        for (Mood m : Mood.values()) {
            moodDist.put(m.name(), 0L);
        }
        sessions.forEach(s -> {
            String mName = s.getMood().name();
            moodDist.put(mName, moodDist.getOrDefault(mName, 0L) + 1);
        });

        // 7. Daily Trends (Last 7 days, including 0s)
        List<DailyStudyMetric> dailyTrends = new ArrayList<>();
        DateTimeFormatter df = DateTimeFormatter.ofPattern("MMM dd");
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            String label = d.format(df);
            long mins = sessions.stream()
                    .filter(s -> s.getSessionDate().equals(d))
                    .mapToLong(StudySession::getDurationMins)
                    .sum();
            dailyTrends.add(new DailyStudyMetric(label, mins));
        }

        // 8. Time slots distribution (Morning, Afternoon, Evening, Night)
        Map<String, Long> slotsMap = new LinkedHashMap<>();
        slotsMap.put("MORNING", 0L);
        slotsMap.put("AFTERNOON", 0L);
        slotsMap.put("EVENING", 0L);
        slotsMap.put("NIGHT", 0L);

        sessions.stream()
                .filter(s -> s.getSessionTime() != null)
                .forEach(s -> {
                    LocalTime t = s.getSessionTime();
                    int hour = t.getHour();
                    if (hour >= 6 && hour < 12) {
                        slotsMap.put("MORNING", slotsMap.get("MORNING") + s.getDurationMins());
                    } else if (hour >= 12 && hour < 18) {
                        slotsMap.put("AFTERNOON", slotsMap.get("AFTERNOON") + s.getDurationMins());
                    } else if (hour >= 18 && hour < 24) {
                        slotsMap.put("EVENING", slotsMap.get("EVENING") + s.getDurationMins());
                    } else {
                        slotsMap.put("NIGHT", slotsMap.get("NIGHT") + s.getDurationMins());
                    }
                });

        List<TimeSlotMetric> timeSlots = slotsMap.entrySet().stream()
                .map(e -> new TimeSlotMetric(e.getKey(), e.getValue()))
                .collect(Collectors.toList());

        // 9. Course-wise Session Counts
        Map<UUID, Long> courseCountMap = sessions.stream()
                .collect(Collectors.groupingBy(s -> s.getCourse().getId(), Collectors.counting()));

        List<CourseSummaryMetric> courseSummaries = courses.stream()
                .map(c -> {
                    long count = courseCountMap.getOrDefault(c.getId(), 0L);
                    return new CourseSummaryMetric(c.getId(), c.getName(), count);
                })
                .collect(Collectors.toList());

        // 10. Focus Score
        int focusScore = calculateFocusScore(sessions, currentStreak, avgUnderstanding);

        // 11. AI Heuristics Insight
        String aiInsight = generateHeuristicInsight(sessions, currentStreak, avgUnderstanding);

        return DashboardResponse.builder()
                .currentStreak(currentStreak)
                .sessionsThisWeek(sessionsThisWeek)
                .studyMinutesThisWeek(studyMinutesThisWeek)
                .averageUnderstanding(avgUnderstanding)
                .focusScore(focusScore)
                .aiInsight(aiInsight)
                .moodDistribution(moodDist)
                .dailyTrends(dailyTrends)
                .timeSlots(timeSlots)
                .courseSessions(courseSummaries)
                .activeCoursesCount(activeCourses)
                .completedCoursesCount(completedCourses)
                .build();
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

    private int calculateFocusScore(List<StudySession> sessions, int streak, double avgUnderstanding) {
        if (sessions.isEmpty()) {
            return 0;
        }

        // Avg Understanding: max 50 points
        double understandingPoints = avgUnderstanding * 5.0;

        // Streak Factor: max 30 points
        double streakPoints = Math.min(streak * 10, 30);

        // Mood Factor: max 20 points
        long totalSessions = sessions.size();
        long focusedOrMotivated = sessions.stream()
                .filter(s -> s.getMood() == Mood.FOCUSED || s.getMood() == Mood.MOTIVATED)
                .count();
        double moodPoints = ((double) focusedOrMotivated / totalSessions) * 20.0;

        int totalScore = (int) Math.round(understandingPoints + streakPoints + moodPoints);
        return Math.min(100, Math.max(0, totalScore));
    }

    private String generateHeuristicInsight(List<StudySession> sessions, int streak, double avgUnderstanding) {
        if (sessions.isEmpty()) {
            return "Welcome to LearnLog! Log your first study session to get custom AI coaching insights.";
        }

        // Rule 1: high streak
        if (streak >= 3) {
            return String.format("Outstanding consistency! A study streak of %d days is excellent. Keeping small, daily logs builds durable learning habits.", streak);
        }

        // Rule 2: Fatigue Check
        long total = sessions.size();
        long burntOut = sessions.stream().filter(s -> s.getMood() == Mood.BURNT_OUT).count();
        double burntOutPercent = ((double) burntOut / total) * 100.0;
        if (burntOutPercent > 30.0) {
            return "You have logged multiple burnt-out sessions recently. Consider shorter study sprints (25-minute Pomodoros) and incorporate active breaks to recover your focus.";
        }

        // Rule 3: Distraction Alert
        long distracted = sessions.stream().filter(s -> s.getMood() == Mood.DISTRACTED).count();
        double distractedPercent = ((double) distracted / total) * 100.0;
        if (distractedPercent > 30.0) {
            return "Distractions are impacting your flow. Try putting your phone in another room or blocking study intervals with focus tools to achieve longer study flow.";
        }

        // Rule 4: Understanding support
        if (avgUnderstanding < 6.0) {
            return String.format("Your understanding averages %.1f/10. Try rewriting notes in your own words (Feynman Technique) or scheduling a review session with a mentor.", avgUnderstanding);
        }

        // Rule 5: Default praise
        return "You are making steady progress! Continue logging your daily study blocks to unlock further behavioral patterns.";
    }
}
