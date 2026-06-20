package com.learnlog.repository;

import com.learnlog.entity.Course;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CourseRepository extends JpaRepository<Course, UUID> {
    List<Course> findByUserIdOrderByCreatedAtDesc(UUID userId);
    Optional<Course> findByIdAndUserId(UUID id, UUID userId);
    boolean existsByUserId(UUID userId);
}
