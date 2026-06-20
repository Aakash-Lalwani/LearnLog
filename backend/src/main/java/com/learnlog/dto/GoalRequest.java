package com.learnlog.dto;

import com.learnlog.enums.GoalTargetType;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

import java.time.LocalDate;

@Data
public class GoalRequest {

    @NotBlank(message = "Goal title is required")
    @Size(max = 200, message = "Goal title must be less than 200 characters")
    private String title;

    @NotNull(message = "Target type is required")
    private GoalTargetType targetType;

    @NotNull(message = "Target value is required")
    @Min(value = 1, message = "Target value must be at least 1")
    private Integer targetValue;

    private LocalDate weekStart; // Optional: will default to current week's Monday if null
}
