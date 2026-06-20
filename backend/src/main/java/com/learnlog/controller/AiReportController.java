package com.learnlog.controller;

import com.learnlog.entity.AiReport;
import com.learnlog.service.AiReportService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reports")
public class AiReportController {

    private final AiReportService reportService;

    public AiReportController(AiReportService reportService) {
        this.reportService = reportService;
    }

    @PostMapping("/generate")
    public ResponseEntity<AiReport> generateReport() {
        AiReport report = reportService.generateReport();
        return new ResponseEntity<>(report, HttpStatus.CREATED);
    }

    @GetMapping("/latest")
    public ResponseEntity<AiReport> getLatestReport() {
        return reportService.getLatestReport()
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.noContent().build()); // Return 204 No Content if none generated yet
    }

    @GetMapping
    public ResponseEntity<List<AiReport>> getMyReports() {
        List<AiReport> reports = reportService.getMyReports();
        return ResponseEntity.ok(reports);
    }

    @GetMapping("/{id}")
    public ResponseEntity<AiReport> getReportById(@PathVariable UUID id) {
        AiReport report = reportService.getReportById(id);
        return ResponseEntity.ok(report);
    }
}
