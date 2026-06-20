package com.learnlog.repository;

import com.learnlog.entity.AiReport;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AiReportRepository extends JpaRepository<AiReport, UUID> {
    List<AiReport> findByUserIdOrderByGeneratedAtDesc(UUID userId);
    Optional<AiReport> findFirstByUserIdOrderByGeneratedAtDesc(UUID userId);
    Optional<AiReport> findByIdAndUserId(UUID id, UUID userId);
}
