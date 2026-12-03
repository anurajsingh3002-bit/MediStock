package com.medistock.inventory.controller;

import com.medistock.inventory.entity.Medicine;
import com.medistock.inventory.service.MedicineService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/medicines")
public class MedicineController {

    private final MedicineService medicineService;

    public MedicineController(MedicineService medicineService) {
        this.medicineService = medicineService;
    }

    // X-Auth-Username is set by the API Gateway's JwtAuthFilter after it
    // verifies the pharmacist's token - this controller never has to look
    // at the token itself, it just trusts this header.
    @PostMapping
    public ResponseEntity<Medicine> addMedicine(
            @Valid @RequestBody Medicine medicine,
            @RequestHeader("X-Auth-Username") String currentUser) {

        Medicine savedMedicine = medicineService.addMedicine(medicine, currentUser);

        return new ResponseEntity<>(savedMedicine, HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Medicine>> getAllMedicines(
            @RequestHeader("X-Auth-Username") String currentUser) {

        return ResponseEntity.ok(
                medicineService.getAllMedicines(currentUser)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Medicine> getMedicineById(
            @PathVariable Long id,
            @RequestHeader("X-Auth-Username") String currentUser) {

        return ResponseEntity.ok(
                medicineService.getMedicineById(id, currentUser)
        );
    }

    @PutMapping("/{id}")
    public ResponseEntity<Medicine> updateMedicine(
            @PathVariable Long id,
            @Valid @RequestBody Medicine medicine,
            @RequestHeader("X-Auth-Username") String currentUser) {

        return ResponseEntity.ok(
                medicineService.updateMedicine(id, medicine, currentUser)
        );
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMedicine(
            @PathVariable Long id,
            @RequestHeader("X-Auth-Username") String currentUser) {

        medicineService.deleteMedicine(id, currentUser);

        return ResponseEntity.noContent().build();
    }
}
