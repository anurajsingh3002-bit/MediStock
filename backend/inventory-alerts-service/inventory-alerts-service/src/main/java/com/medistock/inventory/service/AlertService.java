package com.medistock.inventory.service;

import com.medistock.inventory.entity.Medicine;
import com.medistock.inventory.repository.MedicineRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
public class AlertService {

    private final MedicineRepository medicineRepository;

    @Value("${inventory.low-stock-threshold:10}")
    private Integer lowStockThreshold;

    @Value("${inventory.expiry-alert-days:30}")
    private Integer expiryAlertDays;

    public AlertService(MedicineRepository medicineRepository) {
        this.medicineRepository = medicineRepository;
    }

    public List<Medicine> getLowStockMedicines(String currentUser) {
        return medicineRepository.findByCreatedByAndQuantityLessThan(
                currentUser,
                lowStockThreshold
        );
    }

    public List<Medicine> getExpiringSoonMedicines(String currentUser) {

        LocalDate today = LocalDate.now();
        LocalDate alertDate = today.plusDays(expiryAlertDays);

        return medicineRepository.findByCreatedByAndExpiryDateBetween(
                currentUser,
                today,
                alertDate
        );
    }
}
