package com.learnlog.controller;

import com.learnlog.dto.StudySessionRequest;
import com.learnlog.dto.StudySessionResponse;
import com.learnlog.service.StudySessionService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/sessions")
public class StudySessionController {

    private final StudySessionService sessionService;

    public StudySessionController(StudySessionService sessionService) {
        this.sessionService = sessionService;
    }

    @GetMapping
    public ResponseEntity<?> getSessions(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size
    ) {
        if (page != null && size != null) {
            Page<StudySessionResponse> paginatedSessions = sessionService.getMySessionsPaginated(page, size);
            return ResponseEntity.ok(paginatedSessions);
        }
        return ResponseEntity.ok(sessionService.getMySessions());
    }

    @PostMapping
    public ResponseEntity<StudySessionResponse> createSession(@Valid @RequestBody StudySessionRequest request) {
        StudySessionResponse response = sessionService.createSession(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudySessionResponse> getSessionById(@PathVariable UUID id) {
        StudySessionResponse response = sessionService.getSessionById(id);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteSession(@PathVariable UUID id) {
        sessionService.deleteSession(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Study session deleted successfully");
        return ResponseEntity.ok(response);
    }
}
