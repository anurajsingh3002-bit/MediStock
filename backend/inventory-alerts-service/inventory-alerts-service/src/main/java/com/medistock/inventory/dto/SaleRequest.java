package com.medistock.inventory.dto;

import jakarta.validation.constraints.*;
import java.math.BigDecimal;

public record SaleRequest(
        @NotNull(message = "Medicine is required.") @Positive(message = "Please select a valid medicine.") Long medicineId,
        @NotNull(message = "Quantity is required.") @Positive(message = "Quantity must be greater than 0.") Integer quantity,
        @Size(max = 120, message = "Patient name is too long.") @Pattern(regexp = "^[A-Za-z][A-Za-z .'-]{1,119}$", message = "Patient name contains unsupported characters.") String patientName,
        @Pattern(regexp = "^$|[0-9]{10}$", message = "Mobile number must contain exactly 10 digits.") String patientMobile,
        @NotNull(message = "Medicine price is required.") @DecimalMin(value = "0.00", inclusive = true, message = "Price cannot be negative.") @Digits(integer = 10, fraction = 2, message = "Price must be a valid amount.") BigDecimal unitPrice,
        @NotNull(message = "Discount is required.") @DecimalMin(value = "0.00", inclusive = true, message = "Discount cannot be negative.") @Digits(integer = 10, fraction = 2, message = "Discount must be a valid amount.") BigDecimal discount
) {}
