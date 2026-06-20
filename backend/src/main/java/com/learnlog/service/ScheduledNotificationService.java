package com.learnlog.service;

import com.learnlog.entity.StudySession;
import com.learnlog.entity.User;
import com.learnlog.enums.NotificationType;
import com.learnlog.repository.NotificationRepository;
import com.learnlog.repository.StudySessionRepository;
import com.learnlog.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;
import java.util.stream.Collectors;

@Service
public class ScheduledNotificationService {

    private static final Logger logger = LoggerFactory.getLogger(ScheduledNotificationService.class);

    private final UserRepository userRepository;
    private final StudySessionRepository studySessionRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;

    public ScheduledNotificationService(
            UserRepository userRepository,
            StudySessionRepository studySessionRepository,
            NotificationRepository notificationRepository,
            NotificationService notificationService
    ) {
        this.userRepository = userRepository;
        this.studySessionRepository = studySessionRepository;
        this.notificationRepository = notificationRepository;
        this.notificationService = notificationService;
    }

    /**
     * Inactivity Nudges: Daily scan at 10:00 AM for students with zero study sessions in the last 48 hours.
     */
    @Scheduled(cron = "0 0 10 * * *")
    public void scanAndNudgeInactiveUsers() {
        logger.info("Starting scheduled inactivity nudge scan...");
        List<User> users = userRepository.findAll();
        LocalDate today = LocalDate.now();
        LocalDate twoDaysAgo = today.minusDays(2);

        for (User user : users) {
            // Check if user has logged any sessions in the last 48 hours (between 2 days ago and today inclusive)
            List<StudySession> recentSessions = studySessionRepository.findByUserIdAndSessionDateBetween(
                    user.getId(), twoDaysAgo, today
            );

            if (recentSessions.isEmpty()) {
                // Check if user already has an UNREAD inactivity notification to avoid spamming
                long unreadInactivityCount = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                        .stream()
                        .filter(n -> n.getType() == NotificationType.INACTIVITY && !n.isRead())
                        .count();

                if (unreadInactivityCount == 0) {
                    String message = "It's been 2 days since your last study block! Keep your momentum going by logging a quick 15-minute review today.";
                    notificationService.createNotification(user, NotificationType.INACTIVITY, message);
                    logger.info("Sent inactivity nudge to user: {}", user.getEmail());
                }
            }
        }
        logger.info("Inactivity nudge scan completed.");
    }

    /**
     * Streak Reminders: Evening scan at 8:00 PM warning students if they have an active streak but haven't logged a session today.
     */
    @Scheduled(cron = "0 0 20 * * *")
    public void scanAndRemindStreakSafety() {
        logger.info("Starting scheduled streak safety reminder scan...");
        List<User> users = userRepository.findAll();
        LocalDate today = LocalDate.now();

        for (User user : users) {
            List<StudySession> allSessions = studySessionRepository.findByUserIdOrderBySessionDateDescLoggedAtDesc(user.getId());
            if (allSessions.isEmpty()) {
                continue; // No study history, so no streak exists to protect
            }

            int currentStreak = calculateStreak(allSessions);
            if (currentStreak > 0) {
                // Streak exists. Now check if they have logged any sessions TODAY.
                boolean studiedToday = allSessions.stream()
                        .anyMatch(s -> s.getSessionDate().equals(today));

                if (!studiedToday) {
                    // Check if they already have an unread STREAK notification today
                    boolean alreadyNotifiedToday = notificationRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                            .stream()
                            .anyMatch(n -> n.getType() == NotificationType.STREAK && !n.isRead() && n.getCreatedAt().toLocalDate().equals(today));

                    if (!alreadyNotifiedToday) {
                        String message = String.format("Don't lose your %d-day study streak! Log today's study session before midnight to keep it active.", currentStreak);
                        notificationService.createNotification(user, NotificationType.STREAK, message);
                        logger.info("Sent streak reminder to user: {}", user.getEmail());
                    }
                }
            }
        }
        logger.info("Streak safety reminder scan completed.");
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
