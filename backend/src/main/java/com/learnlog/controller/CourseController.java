package com.learnlog.controller;

import com.learnlog.dto.CourseRequest;
import com.learnlog.dto.CourseResponse;
import com.learnlog.dto.StudySessionResponse;
import com.learnlog.service.CourseService;
import com.learnlog.service.StudySessionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/courses")
public class CourseController {

    private final CourseService courseService;
    private final StudySessionService sessionService;

    public CourseController(CourseService courseService, StudySessionService sessionService) {
        this.courseService = courseService;
        this.sessionService = sessionService;
    }

    @GetMapping
    public ResponseEntity<List<CourseResponse>> getMyCourses() {
        List<CourseResponse> courses = courseService.getMyCourses();
        return ResponseEntity.ok(courses);
    }

    @GetMapping("/check-onboarding")
    public ResponseEntity<Map<String, Boolean>> checkOnboarding() {
        boolean hasCourses = courseService.hasCourses();
        Map<String, Boolean> response = new HashMap<>();
        response.put("isOnboarded", hasCourses);
        return ResponseEntity.ok(response);
    }

    @PostMapping
    public ResponseEntity<CourseResponse> createCourse(@Valid @RequestBody CourseRequest request) {
        CourseResponse response = courseService.createCourse(request);
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CourseResponse> getCourseById(@PathVariable UUID id) {
        CourseResponse response = courseService.getCourseById(id);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<CourseResponse> updateCourse(
            @PathVariable UUID id,
            @Valid @RequestBody CourseRequest request
    ) {
        CourseResponse response = courseService.updateCourse(id, request);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteCourse(@PathVariable UUID id) {
        courseService.deleteCourse(id);
        Map<String, Object> response = new HashMap<>();
        response.put("success", true);
        response.put("message", "Course deleted successfully");
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}/sessions")
    public ResponseEntity<List<StudySessionResponse>> getCourseSessions(@PathVariable UUID id) {
        List<StudySessionResponse> sessions = sessionService.getCourseSessions(id);
        return ResponseEntity.ok(sessions);
    }
}
