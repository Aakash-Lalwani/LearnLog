package com.learnlog.dto;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class MentorCommentResponse {
    private UUID id;
    private UUID mentorId;
    private UUID studentId;
    private String message;
    private LocalDateTime createdAt;
}
