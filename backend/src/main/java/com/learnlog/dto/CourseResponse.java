package com.learnlog.dto;

import com.learnlog.enums.CourseStatus;
import com.learnlog.enums.EnrollmentReason;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class CourseResponse {
    private UUID id;
    private UUID userId;
    private String name;
    private String platform;
    private EnrollmentReason enrollmentReason;
    private String reasonNote;
    private Integer initialConfidence;
    private String expectedOutcome;
    private CourseStatus status;
    private Integer semester;
    private LocalDate startDate;
    private LocalDate endDate;
    private LocalDateTime createdAt;
}
