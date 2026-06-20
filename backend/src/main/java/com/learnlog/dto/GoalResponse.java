package com.learnlog.dto;

import com.learnlog.enums.GoalTargetType;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class GoalResponse {
    private UUID id;
    private UUID userId;
    private String title;
    private GoalTargetType targetType;
    private Integer targetValue;
    private Integer currentValue; // Dynamically computed current week study sessions or minutes
    private LocalDate weekStart;
    private boolean isAchieved;
    private Integer streakCount;
    private LocalDateTime createdAt;
}
