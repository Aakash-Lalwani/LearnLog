package com.learnlog.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "ai_reports")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiReport {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "report_type", nullable = false, length = 30)
    @Builder.Default
    private String reportType = "WEEKLY";

    @Column(name = "week_start", nullable = false)
    private LocalDate weekStart;

    @Column(name = "focus_score", nullable = false)
    private Integer focusScore;

    @Column(name = "discipline_score", nullable = false)
    private Integer disciplineScore;

    @Column(name = "burnout_risk", nullable = false, length = 20)
    private String burnoutRisk;

    @Column(name = "best_time_slot", nullable = false, length = 50)
    private String bestTimeSlot;

    @Column(name = "most_avoided", nullable = false, length = 200)
    private String mostAvoided;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "insights_json", nullable = false, columnDefinition = "jsonb")
    private Map<String, Object> insightsJson;

    @CreationTimestamp
    @Column(name = "generated_at", updatable = false)
    private LocalDateTime generatedAt;
}
