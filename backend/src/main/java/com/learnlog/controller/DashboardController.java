package com.learnlog.controller;

import com.learnlog.dto.CourseSummaryMetric;
import com.learnlog.dto.DashboardResponse;
import com.learnlog.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/users/me/dashboard")
    public ResponseEntity<DashboardResponse> getDashboardData() {
        return ResponseEntity.ok(dashboardService.getDashboardData());
    }

    @GetMapping("/sessions/stats")
    public ResponseEntity<DashboardResponse> getSessionStats() {
        return ResponseEntity.ok(dashboardService.getDashboardData());
    }

    @GetMapping("/courses/summary")
    public ResponseEntity<List<CourseSummaryMetric>> getCoursesSummary() {
        return ResponseEntity.ok(dashboardService.getDashboardData().getCourseSessions());
    }
}
