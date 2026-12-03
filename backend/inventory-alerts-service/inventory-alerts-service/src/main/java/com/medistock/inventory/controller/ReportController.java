package com.medistock.inventory.controller;

import com.medistock.inventory.service.ReportService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/reports")
public class ReportController {

    private final ReportService reportService;

    public ReportController(ReportService reportService) {
        this.reportService = reportService;
    }

    @GetMapping("/weekly")
    public ResponseEntity<Map<String, Object>> getWeeklySummary(
            @RequestHeader("X-Auth-Username") String currentUser) {
        return ResponseEntity.ok(
                reportService.getWeeklySummary(currentUser)
        );
    }
}
