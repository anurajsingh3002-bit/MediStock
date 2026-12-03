package com.medistock.inventory.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDate;

@Entity
@Table(name = "medicines")
public class Medicine {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @NotBlank(message = "Medicine name is required.") @Size(min = 2, max = 150, message = "Medicine name must be 2-150 characters.") @Pattern(regexp = "^[A-Za-z0-9][A-Za-z0-9 .()'/-]{1,149}$", message = "Medicine name contains unsupported characters.")
    @Column(nullable = false, length = 150) private String name;
    @NotNull(message = "Quantity is required.") @Min(value = 0, message = "Quantity cannot be negative.")
    @Column(nullable = false) private Integer quantity;
    @NotNull(message = "Expiry date is required.") @FutureOrPresent(message = "Expiry date cannot be in the past.")
    @Column(name = "expiry_date", nullable = false) private LocalDate expiryDate;
    @Column(name = "created_by", nullable = false, length = 80) private String createdBy;

    public Long getId() { return id; }
    public String getName() { return name; } public void setName(String name) { this.name = name; }
    public Integer getQuantity() { return quantity; } public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public LocalDate getExpiryDate() { return expiryDate; } public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }
    public String getCreatedBy() { return createdBy; } public void setCreatedBy(String createdBy) { this.createdBy = createdBy; }
}
