package com.medistock.inventory.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record BatchSaleRequest(
        @NotEmpty(message = "At least one medicine is required.")
        List<@Valid SaleRequest> items
) {}
