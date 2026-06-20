package com.learnlog.service;

import com.learnlog.dto.CourseRequest;
import com.learnlog.dto.CourseResponse;
import com.learnlog.entity.Course;
import com.learnlog.entity.User;
import com.learnlog.enums.CourseStatus;
import com.learnlog.exception.CustomException;
import com.learnlog.repository.CourseRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class CourseService {

    private final CourseRepository courseRepository;
    private final UserService userService;

    public CourseService(CourseRepository courseRepository, UserService userService) {
        this.courseRepository = courseRepository;
        this.userService = userService;
    }

    public List<CourseResponse> getMyCourses() {
        User user = userService.getCurrentUserEntity();
        return courseRepository.findByUserIdOrderByCreatedAtDesc(user.getId())
                .stream()
                .map(this::mapToCourseResponse)
                .collect(Collectors.toList());
    }

    public boolean hasCourses() {
        User user = userService.getCurrentUserEntity();
        return courseRepository.existsByUserId(user.getId());
    }

    @Transactional
    public CourseResponse createCourse(CourseRequest request) {
        User user = userService.getCurrentUserEntity();

        Course course = Course.builder()
                .user(user)
                .name(request.getName())
                .platform(request.getPlatform())
                .enrollmentReason(request.getEnrollmentReason())
                .reasonNote(request.getReasonNote())
                .initialConfidence(request.getInitialConfidence())
                .expectedOutcome(request.getExpectedOutcome())
                .status(request.getStatus() != null ? request.getStatus() : CourseStatus.ACTIVE)
                .semester(request.getSemester())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .build();

        Course savedCourse = courseRepository.save(course);
        return mapToCourseResponse(savedCourse);
    }

    public CourseResponse getCourseById(UUID courseId) {
        Course course = getValidatedCourse(courseId);
        return mapToCourseResponse(course);
    }

    @Transactional
    public CourseResponse updateCourse(UUID courseId, CourseRequest request) {
        Course course = getValidatedCourse(courseId);

        course.setName(request.getName());
        course.setPlatform(request.getPlatform());
        course.setEnrollmentReason(request.getEnrollmentReason());
        course.setReasonNote(request.getReasonNote());
        course.setInitialConfidence(request.getInitialConfidence());
        course.setExpectedOutcome(request.getExpectedOutcome());
        if (request.getStatus() != null) {
            course.setStatus(request.getStatus());
        }
        course.setSemester(request.getSemester());
        course.setStartDate(request.getStartDate());
        course.setEndDate(request.getEndDate());

        Course updatedCourse = courseRepository.save(course);
        return mapToCourseResponse(updatedCourse);
    }

    @Transactional
    public void deleteCourse(UUID courseId) {
        Course course = getValidatedCourse(courseId);
        courseRepository.delete(course);
    }

    public Course getValidatedCourse(UUID courseId) {
        User user = userService.getCurrentUserEntity();
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new CustomException("Course not found", HttpStatus.NOT_FOUND));

        if (!course.getUser().getId().equals(user.getId())) {
            throw new CustomException("Access denied: You do not own this course", HttpStatus.FORBIDDEN);
        }

        return course;
    }

    public CourseResponse mapToCourseResponse(Course course) {
        return CourseResponse.builder()
                .id(course.getId())
                .userId(course.getUser().getId())
                .name(course.getName())
                .platform(course.getPlatform())
                .enrollmentReason(course.getEnrollmentReason())
                .reasonNote(course.getReasonNote())
                .initialConfidence(course.getInitialConfidence())
                .expectedOutcome(course.getExpectedOutcome())
                .status(course.getStatus())
                .semester(course.getSemester())
                .startDate(course.getStartDate())
                .endDate(course.getEndDate())
                .createdAt(course.getCreatedAt())
                .build();
    }
}
