package com.learnlog.controller;

import com.learnlog.dto.MentorCommentRequest;
import com.learnlog.dto.MentorCommentResponse;
import com.learnlog.dto.MentorStudentResponse;
import com.learnlog.dto.StudentJournalResponse;
import com.learnlog.entity.User;
import com.learnlog.service.MentorService;
import com.learnlog.service.UserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/mentor")
@PreAuthorize("hasRole('MENTOR')")
public class MentorController {

    private final MentorService mentorService;
    private final UserService userService;

    public MentorController(MentorService mentorService, UserService userService) {
        this.mentorService = mentorService;
        this.userService = userService;
    }

    @GetMapping("/students")
    public ResponseEntity<List<MentorStudentResponse>> getLinkedStudents() {
        User mentor = userService.getCurrentUserEntity();
        List<MentorStudentResponse> response = mentorService.getLinkedStudents(mentor.getId());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/students/{studentId}/journal")
    public ResponseEntity<StudentJournalResponse> getStudentJournal(@PathVariable UUID studentId) {
        User mentor = userService.getCurrentUserEntity();
        StudentJournalResponse response = mentorService.getStudentJournal(mentor.getId(), studentId);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/students/{studentId}/comment")
    public ResponseEntity<MentorCommentResponse> addComment(
            @PathVariable UUID studentId,
            @Valid @RequestBody MentorCommentRequest request
    ) {
        User mentor = userService.getCurrentUserEntity();
        MentorCommentResponse response = mentorService.addComment(mentor.getId(), studentId, request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @DeleteMapping("/comments/{commentId}")
    public ResponseEntity<Map<String, Object>> deleteComment(@PathVariable UUID commentId) {
        User mentor = userService.getCurrentUserEntity();
        mentorService.deleteComment(mentor.getId(), commentId);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Comment deleted successfully");
        return ResponseEntity.ok(response);
    }
}
