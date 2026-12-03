package com.medistock.inventory.controller;

import com.medistock.inventory.dto.SaleRequest;
import com.medistock.inventory.dto.BatchSaleRequest;
import com.medistock.inventory.entity.Sale;
import com.medistock.inventory.service.SaleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController @RequestMapping("/api/sales")
public class SaleController {
    private final SaleService saleService;
    public SaleController(SaleService saleService) { this.saleService = saleService; }

    @PostMapping
    public ResponseEntity<Sale> recordSale(@Valid @RequestBody SaleRequest request, @RequestHeader("X-Auth-Username") String currentUser) {
        return new ResponseEntity<>(saleService.recordSale(request, currentUser), HttpStatus.CREATED);
    }

    @PostMapping("/batch")
    public ResponseEntity<List<Sale>> recordBatchSale(@Valid @RequestBody BatchSaleRequest request, @RequestHeader("X-Auth-Username") String currentUser) {
        return new ResponseEntity<>(saleService.recordBatchSale(request, currentUser), HttpStatus.CREATED);
    }

    @GetMapping
    public ResponseEntity<List<Sale>> getAllSales(@RequestHeader("X-Auth-Username") String currentUser) {
        return ResponseEntity.ok(saleService.getAllSales(currentUser));
    }
}
