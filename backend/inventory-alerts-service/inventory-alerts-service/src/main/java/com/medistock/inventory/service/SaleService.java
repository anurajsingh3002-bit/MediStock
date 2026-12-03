package com.medistock.inventory.service;

import com.medistock.inventory.dto.SaleRequest;
import com.medistock.inventory.dto.BatchSaleRequest;
import com.medistock.inventory.entity.Medicine;
import com.medistock.inventory.entity.Sale;
import com.medistock.inventory.repository.MedicineRepository;
import com.medistock.inventory.repository.SaleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

@Service
public class SaleService {
    private final SaleRepository saleRepository;
    private final MedicineRepository medicineRepository;
    public SaleService(SaleRepository saleRepository, MedicineRepository medicineRepository) { this.saleRepository = saleRepository; this.medicineRepository = medicineRepository; }

    @Transactional
    public Sale recordSale(SaleRequest request, String currentUser) {
        Medicine medicine = medicineRepository.findByIdAndCreatedBy(request.medicineId(), currentUser).orElseThrow(() -> new IllegalArgumentException("Medicine not found in your inventory."));
        if (medicine.getQuantity() < request.quantity()) throw new IllegalArgumentException("Not enough stock available.");
        BigDecimal gross = request.unitPrice().multiply(BigDecimal.valueOf(request.quantity()));
        BigDecimal discount = request.discount().min(gross);
        BigDecimal total = gross.subtract(discount).setScale(2, RoundingMode.HALF_UP);

        medicine.setQuantity(medicine.getQuantity() - request.quantity());
        medicineRepository.save(medicine);

        Sale sale = new Sale();
        sale.setMedicineId(medicine.getId()); sale.setMedicineName(medicine.getName()); sale.setQuantity(request.quantity());
        sale.setUnitPrice(request.unitPrice().setScale(2, RoundingMode.HALF_UP)); sale.setDiscount(discount.setScale(2, RoundingMode.HALF_UP)); sale.setTotalAmount(total);
        sale.setPatientName(blankToNull(request.patientName())); sale.setPatientMobile(blankToNull(request.patientMobile()));
        sale.setInvoiceNumber("MS-" + LocalDate.now().toString().replace("-", "") + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        sale.setSaleDate(LocalDate.now()); sale.setCreatedBy(currentUser);
        return saleRepository.save(sale);
    }


    @Transactional
    public List<Sale> recordBatchSale(BatchSaleRequest request, String currentUser) {
        if (request.items().size() == 1) return List.of(recordSale(request.items().get(0), currentUser));

        Map<Long, Integer> requestedByMedicine = new HashMap<>();
        Map<Long, Medicine> medicines = new HashMap<>();
        for (SaleRequest item : request.items()) {
            if (requestedByMedicine.put(item.medicineId(), requestedByMedicine.getOrDefault(item.medicineId(), 0) + item.quantity()) != null) {
                throw new IllegalArgumentException("A medicine can only be added once to the same bill.");
            }
        }

        for (Long medicineId : requestedByMedicine.keySet()) {
            Medicine medicine = medicineRepository.findByIdAndCreatedBy(medicineId, currentUser)
                    .orElseThrow(() -> new IllegalArgumentException("Medicine not found in your inventory."));
            if (medicine.getQuantity() < requestedByMedicine.get(medicineId)) {
                throw new IllegalArgumentException("Not enough stock available for " + medicine.getName() + ".");
            }
            medicines.put(medicineId, medicine);
        }

        String invoiceNumber = "MS-" + LocalDate.now().toString().replace("-", "") + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        List<Sale> sales = new ArrayList<>();
        for (SaleRequest item : request.items()) {
            Medicine medicine = medicines.get(item.medicineId());
            BigDecimal gross = item.unitPrice().multiply(BigDecimal.valueOf(item.quantity()));
            BigDecimal discount = item.discount().min(gross);
            BigDecimal total = gross.subtract(discount).setScale(2, RoundingMode.HALF_UP);
            medicine.setQuantity(medicine.getQuantity() - item.quantity());

            Sale sale = new Sale();
            sale.setMedicineId(medicine.getId()); sale.setMedicineName(medicine.getName()); sale.setQuantity(item.quantity());
            sale.setUnitPrice(item.unitPrice().setScale(2, RoundingMode.HALF_UP)); sale.setDiscount(discount.setScale(2, RoundingMode.HALF_UP)); sale.setTotalAmount(total);
            sale.setPatientName(blankToNull(item.patientName())); sale.setPatientMobile(blankToNull(item.patientMobile()));
            sale.setInvoiceNumber(invoiceNumber); sale.setSaleDate(LocalDate.now()); sale.setCreatedBy(currentUser);
            sales.add(sale);
        }
        medicineRepository.saveAll(medicines.values());
        return saleRepository.saveAll(sales);
    }

    public List<Sale> getAllSales(String currentUser) { return saleRepository.findByCreatedBy(currentUser); }
    private String blankToNull(String value) { return value == null || value.isBlank() ? null : value.trim(); }
}
