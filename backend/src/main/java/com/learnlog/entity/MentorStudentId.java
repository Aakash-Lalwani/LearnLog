package com.learnlog.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class MentorStudentId implements Serializable {

    @Column(name = "mentor_id")
    private UUID mentorId;

    @Column(name = "student_id")
    private UUID studentId;

    public MentorStudentId() {}

    public MentorStudentId(UUID mentorId, UUID studentId) {
        this.mentorId = mentorId;
        this.studentId = studentId;
    }

    public UUID getMentorId() {
        return mentorId;
    }

    public void setMentorId(UUID mentorId) {
        this.mentorId = mentorId;
    }

    public UUID getStudentId() {
        return studentId;
    }

    public void setStudentId(UUID studentId) {
        this.studentId = studentId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        MentorStudentId that = (MentorStudentId) o;
        return Objects.equals(mentorId, that.mentorId) &&
                Objects.equals(studentId, that.studentId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(mentorId, studentId);
    }
}
