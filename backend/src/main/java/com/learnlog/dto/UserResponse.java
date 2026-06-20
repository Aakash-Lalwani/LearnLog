package com.learnlog.dto;

import com.learnlog.enums.Plan;
import com.learnlog.enums.Role;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class UserResponse {
    private UUID id;
    private String name;
    private String email;
    private Role role;
    private Integer year;
    private String stream;
    private String college;
    private boolean isVerified;
    private Plan plan;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
