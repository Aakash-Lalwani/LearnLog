package com.learnlog.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class MentorStudentResponse {
    private UUID studentId;
    private String name;
    private String email;
    private String stream;
    private Integer year;
    private String college;
    private LocalDateTime linkedAt;
    private Integer totalSessions;
    private Double avgUnderstanding;
    private Integer currentStreak;
}
