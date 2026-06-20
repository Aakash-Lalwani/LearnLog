package com.learnlog.service;

import com.learnlog.dto.StudySessionRequest;
import com.learnlog.dto.StudySessionResponse;
import com.learnlog.entity.Course;
import com.learnlog.entity.StudySession;
import com.learnlog.entity.User;
import com.learnlog.exception.CustomException;
import com.learnlog.repository.StudySessionRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class StudySessionService {

    private final StudySessionRepository sessionRepository;
    private final CourseService courseService;
    private final UserService userService;

    public StudySessionService(
            StudySessionRepository sessionRepository,
            CourseService courseService,
            UserService userService
    ) {
        this.sessionRepository = sessionRepository;
        this.courseService = courseService;
        this.userService = userService;
    }

    public List<StudySessionResponse> getMySessions() {
        User user = userService.getCurrentUserEntity();
        return sessionRepository.findByUserIdOrderBySessionDateDescLoggedAtDesc(user.getId())
                .stream()
                .map(this::mapToSessionResponse)
                .collect(Collectors.toList());
    }

    public Page<StudySessionResponse> getMySessionsPaginated(int page, int size) {
        User user = userService.getCurrentUserEntity();
        Pageable pageable = PageRequest.of(
                page, 
                size, 
                Sort.by(Sort.Direction.DESC, "sessionDate", "loggedAt")
        );
        return sessionRepository.findByUserId(user.getId(), pageable)
                .map(this::mapToSessionResponse);
    }

    public List<StudySessionResponse> getCourseSessions(UUID courseId) {
        // Enforces ownership of the course first
        Course course = courseService.getValidatedCourse(courseId);
        return sessionRepository.findByCourseIdAndUserIdOrderBySessionDateDescLoggedAtDesc(course.getId(), course.getUser().getId())
                .stream()
                .map(this::mapToSessionResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public StudySessionResponse createSession(StudySessionRequest request) {
        User user = userService.getCurrentUserEntity();
        // Enforces that the course exists and belongs to the authenticated user
        Course course = courseService.getValidatedCourse(request.getCourseId());

        StudySession session = StudySession.builder()
                .user(user)
                .course(course)
                .topic(request.getTopic())
                .durationMins(request.getDurationMins())
                .mood(request.getMood())
                .understanding(request.getUnderstanding())
                .notes(request.getNotes())
                .sessionDate(request.getSessionDate())
                .sessionTime(request.getSessionTime())
                .build();

        StudySession savedSession = sessionRepository.save(session);
        return mapToSessionResponse(savedSession);
    }

    public StudySessionResponse getSessionById(UUID sessionId) {
        StudySession session = getValidatedSession(sessionId);
        return mapToSessionResponse(session);
    }

    @Transactional
    public void deleteSession(UUID sessionId) {
        StudySession session = getValidatedSession(sessionId);
        sessionRepository.delete(session);
    }

    private StudySession getValidatedSession(UUID sessionId) {
        User user = userService.getCurrentUserEntity();
        StudySession session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new CustomException("Study session not found", HttpStatus.NOT_FOUND));

        if (!session.getUser().getId().equals(user.getId())) {
            throw new CustomException("Access denied: You do not own this study session", HttpStatus.FORBIDDEN);
        }

        return session;
    }

    private StudySessionResponse mapToSessionResponse(StudySession session) {
        return StudySessionResponse.builder()
                .id(session.getId())
                .userId(session.getUser().getId())
                .courseId(session.getCourse().getId())
                .courseName(session.getCourse().getName())
                .topic(session.getTopic())
                .durationMins(session.getDurationMins())
                .mood(session.getMood())
                .understanding(session.getUnderstanding())
                .notes(session.getNotes())
                .sessionDate(session.getSessionDate())
                .sessionTime(session.getSessionTime())
                .loggedAt(session.getLoggedAt())
                .build();
    }
}
