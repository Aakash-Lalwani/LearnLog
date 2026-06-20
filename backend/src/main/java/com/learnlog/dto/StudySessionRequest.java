package com.learnlog.dto;

import com.learnlog.enums.Mood;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Data
public class StudySessionRequest {

    @NotNull(message = "Course selection is required")
    private UUID courseId;

    @NotBlank(message = "Topic is required")
    @Size(max = 300, message = "Topic must be less than 300 characters")
    private String topic;

    @NotNull(message = "Duration is required")
    @Min(value = 1, message = "Duration must be at least 1 minute")
    private Integer durationMins;

    @NotNull(message = "Mood selection is required")
    private Mood mood;

    @Min(value = 1, message = "Understanding level must be at least 1")
    @Max(value = 10, message = "Understanding level must not exceed 10")
    private Integer understanding;

    private String notes;

    @NotNull(message = "Session date is required")
    private LocalDate sessionDate;

    private LocalTime sessionTime;
}
