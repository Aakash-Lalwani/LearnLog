package com.learnlog.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class MentorCommentRequest {

    @NotBlank(message = "Comment message cannot be blank")
    @Size(max = 1000, message = "Comment message must not exceed 1000 characters")
    private String message;
}
