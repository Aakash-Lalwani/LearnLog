package com.learnlog.dto;

import com.learnlog.enums.CourseStatus;
import com.learnlog.enums.EnrollmentReason;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class CourseRequest {

    @NotBlank(message = "Course name is required")
    @Size(max = 200, message = "Course name must be less than 200 characters")
    private String name;

    @Size(max = 100, message = "Platform must be less than 100 characters")
    private String platform;

    @NotNull(message = "Enrollment reason is required")
    private EnrollmentReason enrollmentReason;

    private String reasonNote;

    @Min(value = 1, message = "Initial confidence must be at least 1")
    @Max(value = 10, message = "Initial confidence must not exceed 10")
    private Integer initialConfidence;

    private String expectedOutcome;

    private CourseStatus status; // Optional, default handled by service/entity

    @Min(value = 1, message = "Semester must be at least 1")
    private Integer semester;

    private LocalDate startDate;

    private LocalDate endDate;
}
