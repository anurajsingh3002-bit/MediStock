package com.medistock.inventory.controller;

import com.medistock.inventory.entity.Medicine;
import com.medistock.inventory.service.AlertService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/alerts")
public class AlertController {

    private final AlertService alertService;

    public AlertController(AlertService alertService) {
        this.alertService = alertService;
    }

    @GetMapping("/low-stock")
    public ResponseEntity<List<Medicine>> getLowStockMedicines(
            @RequestHeader("X-Auth-Username") String currentUser) {
        return ResponseEntity.ok(
                alertService.getLowStockMedicines(currentUser)
        );
    }

    @GetMapping("/expiring-soon")
    public ResponseEntity<List<Medicine>> getExpiringSoonMedicines(
            @RequestHeader("X-Auth-Username") String currentUser) {
        return ResponseEntity.ok(
                alertService.getExpiringSoonMedicines(currentUser)
        );
    }
}
