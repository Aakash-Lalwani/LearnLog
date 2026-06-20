package com.learnlog.repository;

import com.learnlog.entity.MentorStudent;
import com.learnlog.entity.MentorStudentId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MentorStudentRepository extends JpaRepository<MentorStudent, MentorStudentId> {
    List<MentorStudent> findAllByIdMentorId(UUID mentorId);
    boolean existsByIdMentorIdAndIdStudentId(UUID mentorId, UUID studentId);
}
