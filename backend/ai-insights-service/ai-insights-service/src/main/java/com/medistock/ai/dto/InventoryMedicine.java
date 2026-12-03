package com.medistock.ai.dto;

import java.time.LocalDate;

public record InventoryMedicine(
        Long id,
        String name,
        Integer quantity,
        LocalDate expiryDate
) {
}