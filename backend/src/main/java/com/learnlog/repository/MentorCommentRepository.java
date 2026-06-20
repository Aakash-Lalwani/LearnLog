package com.learnlog.repository;

import com.learnlog.entity.MentorComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MentorCommentRepository extends JpaRepository<MentorComment, UUID> {
    List<MentorComment> findAllByStudentIdOrderByCreatedAtDesc(UUID studentId);
    Optional<MentorComment> findByIdAndMentorId(UUID commentId, UUID mentorId);
}
