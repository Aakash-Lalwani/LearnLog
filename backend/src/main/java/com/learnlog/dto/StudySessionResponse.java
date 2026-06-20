package com.learnlog.dto;

import com.learnlog.enums.Mood;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.UUID;

@Data
@Builder
public class StudySessionResponse {
    private UUID id;
    private UUID userId;
    private UUID courseId;
    private String courseName;
    private String topic;
    private Integer durationMins;
    private Mood mood;
    private Integer understanding;
    private String notes;
    private LocalDate sessionDate;
    private LocalTime sessionTime;
    private LocalDateTime loggedAt;
}
