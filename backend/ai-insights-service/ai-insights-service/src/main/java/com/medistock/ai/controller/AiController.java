package com.medistock.ai.controller;

import com.medistock.ai.service.AiInsightService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final AiInsightService aiInsightService;

    public AiController(AiInsightService aiInsightService) {
        this.aiInsightService = aiInsightService;
    }

    @GetMapping("/weather-label")
    public ResponseEntity<Map<String, Object>> getWeatherLabel(
            @RequestParam double temperatureC,
            @RequestParam int weatherCode,
            @RequestHeader("X-Auth-Username") String currentUser) {
        return ResponseEntity.ok(Map.of("label", aiInsightService.generateWeatherLabel(temperatureC, weatherCode)));
    }

    @GetMapping("/weather-advice")
    public ResponseEntity<Map<String, Object>> getWeatherAdvice(
            @RequestParam double temperatureC,
            @RequestParam int weatherCode,
            @RequestHeader("X-Auth-Username") String currentUser) {
        return ResponseEntity.ok(Map.of("suggestions", aiInsightService.generateWeatherAdvice(temperatureC, weatherCode)));
    }

    @GetMapping("/insights")
    public ResponseEntity<Map<String, Object>> getInsights(
            @RequestHeader("X-Auth-Username") String currentUser) {

        List<String> insights =
                aiInsightService.generateInsights(currentUser);

        return ResponseEntity.ok(
                Map.of(
                        "insights", insights
                )
        );
    }
}
