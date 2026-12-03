package com.medistock.ai.dto;

import java.time.LocalDate;

public record InventorySale(
        Long id,
        Long medicineId,
        String medicineName,
        Integer quantity,
        LocalDate saleDate
) {
}