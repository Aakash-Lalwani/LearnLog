package com.learnlog.dto;

import com.learnlog.enums.CourseStatus;
import com.learnlog.enums.EnrollmentReason;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Data
@Builder
public class StudentJournalResponse {

    private StudentProfile profile;
    private List<CourseSnapshot> courses;
    private List<SessionSnapshot> recentSessions;
    private AiReportSummary latestReport; // Nullable if no reports exist
    private List<MentorCommentResponse> comments;

    @Data
    @Builder
    public static class StudentProfile {
        private String name;
        private String email;
        private String stream;
        private Integer year;
        private String college;
    }

    @Data
    @Builder
    public static class CourseSnapshot {
        private UUID id;
        private String name;
        private String platform;
        private EnrollmentReason enrollmentReason;
        private CourseStatus status;
        private LocalDate startDate;
        private String expectedOutcome;
    }

    @Data
    @Builder
    public static class SessionSnapshot {
        private UUID id;
        private String topic;
        private Integer durationMins;
        private String mood;
        private Integer understanding;
        private String notes;
        private LocalDate sessionDate;
    }

    @Data
    @Builder
    public static class AiReportSummary {
        private Integer focusScore;
        private Integer disciplineScore;
        private String burnoutRisk;
        private String bestTimeSlot;
        private String mostAvoided;
        private List<String> insightBullets;
        private LocalDateTime generatedAt;
    }
}
