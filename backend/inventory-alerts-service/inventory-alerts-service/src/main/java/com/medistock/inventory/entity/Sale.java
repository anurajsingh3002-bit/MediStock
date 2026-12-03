package com.medistock.inventory.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(name = "sales")
public class Sale {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(nullable = false) private Long medicineId;
    @Column(nullable = false, length = 150) private String medicineName;
    @Column(nullable = false) private Integer quantity;
    @Column(name = "unit_price", precision = 12, scale = 2, nullable = false) private BigDecimal unitPrice = BigDecimal.ZERO;
    @Column(precision = 12, scale = 2, nullable = false) private BigDecimal discount = BigDecimal.ZERO;
    @Column(name = "total_amount", precision = 12, scale = 2, nullable = false) private BigDecimal totalAmount = BigDecimal.ZERO;
    @Column(name = "patient_name", length = 120) private String patientName;
    @Column(name = "patient_mobile", length = 10) private String patientMobile;
    @Column(name = "invoice_number", length = 40) private String invoiceNumber;
    @Column(nullable = false) private LocalDate saleDate;
    @Column(name = "created_by", nullable = false, length = 80) private String createdBy;

    public Long getId() { return id; }
    public Long getMedicineId() { return medicineId; } public void setMedicineId(Long v) { medicineId = v; }
    public String getMedicineName() { return medicineName; } public void setMedicineName(String v) { medicineName = v; }
    public Integer getQuantity() { return quantity; } public void setQuantity(Integer v) { quantity = v; }
    public BigDecimal getUnitPrice() { return unitPrice; } public void setUnitPrice(BigDecimal v) { unitPrice = v == null ? BigDecimal.ZERO : v; }
    public BigDecimal getDiscount() { return discount; } public void setDiscount(BigDecimal v) { discount = v == null ? BigDecimal.ZERO : v; }
    public BigDecimal getTotalAmount() { return totalAmount; } public void setTotalAmount(BigDecimal v) { totalAmount = v == null ? BigDecimal.ZERO : v; }
    public String getPatientName() { return patientName; } public void setPatientName(String v) { patientName = v; }
    public String getPatientMobile() { return patientMobile; } public void setPatientMobile(String v) { patientMobile = v; }
    public String getInvoiceNumber() { return invoiceNumber; } public void setInvoiceNumber(String v) { invoiceNumber = v; }
    public LocalDate getSaleDate() { return saleDate; } public void setSaleDate(LocalDate v) { saleDate = v; }
    public String getCreatedBy() { return createdBy; } public void setCreatedBy(String v) { createdBy = v; }
}
