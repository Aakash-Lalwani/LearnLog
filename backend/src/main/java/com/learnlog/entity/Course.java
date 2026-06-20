package com.learnlog.entity;

import com.learnlog.enums.CourseStatus;
import com.learnlog.enums.EnrollmentReason;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "courses")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Course {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(length = 100)
    private String platform;

    @Enumerated(EnumType.STRING)
    @Column(name = "enrollment_reason", nullable = false, length = 50)
    private EnrollmentReason enrollmentReason;

    @Column(name = "reason_note", columnDefinition = "TEXT")
    private String reasonNote;

    @Column(name = "initial_confidence")
    private Integer initialConfidence;

    @Column(name = "expected_outcome", columnDefinition = "TEXT")
    private String expectedOutcome;

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    @Builder.Default
    private CourseStatus status = CourseStatus.ACTIVE;

    private Integer semester;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
