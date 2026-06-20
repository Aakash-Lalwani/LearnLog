package com.learnlog.repository;

import com.learnlog.entity.StudySession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface StudySessionRepository extends JpaRepository<StudySession, UUID> {
    Page<StudySession> findByUserId(UUID userId, Pageable pageable);
    List<StudySession> findByUserIdOrderBySessionDateDescLoggedAtDesc(UUID userId);
    List<StudySession> findByCourseIdAndUserIdOrderBySessionDateDescLoggedAtDesc(UUID courseId, UUID userId);
    Optional<StudySession> findByIdAndUserId(UUID id, UUID userId);
    List<StudySession> findByUserIdAndSessionDateBetween(UUID userId, java.time.LocalDate startDate, java.time.LocalDate endDate);
}
