package com.learnlog.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    private Integer currentStreak;
    private Long sessionsThisWeek;
    private Long studyMinutesThisWeek;
    private Double averageUnderstanding;
    private Integer focusScore;
    private String aiInsight;
    private Map<String, Long> moodDistribution;
    private List<DailyStudyMetric> dailyTrends;
    private List<TimeSlotMetric> timeSlots;
    private List<CourseSummaryMetric> courseSessions;
    private Long activeCoursesCount;
    private Long completedCoursesCount;
}
