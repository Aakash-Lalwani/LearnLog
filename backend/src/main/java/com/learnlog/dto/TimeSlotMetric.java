package com.learnlog.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class TimeSlotMetric {
    private String slot; // MORNING, AFTERNOON, EVENING, NIGHT
    private Long minutes;
}
