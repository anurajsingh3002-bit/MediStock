package com.medistock.inventory.service;

import com.medistock.inventory.entity.Medicine;
import com.medistock.inventory.entity.Sale;
import com.medistock.inventory.repository.MedicineRepository;
import com.medistock.inventory.repository.SaleRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.YearMonth;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final SaleRepository saleRepository;
    private final MedicineRepository medicineRepository;

    public ReportService(SaleRepository saleRepository, MedicineRepository medicineRepository) {

        this.saleRepository = saleRepository;
        this.medicineRepository = medicineRepository;
    }

    public Map<String, Object> getWeeklySummary(String currentUser) {

        LocalDate today = LocalDate.now();
        LocalDate weekStart = today.minusDays(6);

        List<Sale> weeklySales = saleRepository.findByCreatedByAndSaleDateBetween(currentUser, weekStart, today);

        Map<String, Integer> salesByMedicine = weeklySales.stream()
                        .collect(Collectors.groupingBy(
                                Sale::getMedicineName,
                                Collectors.summingInt(Sale::getQuantity)
                        ));

        List<Map<String, Object>> top5Medicines = salesByMedicine.entrySet().stream()
                        .sorted(Map.Entry.<String, Integer>comparingByValue().reversed()).limit(5)
                        .map(entry -> {
                            Map<String, Object> medicine = new LinkedHashMap<>();
                            medicine.put("medicineName", entry.getKey());
                            medicine.put("quantitySold", entry.getValue());
                            return medicine;
                        })
                        .toList();

        YearMonth nextMonth = YearMonth.from(today).plusMonths(1);

        LocalDate nextMonthStart = nextMonth.atDay(1);

        LocalDate nextMonthEnd = nextMonth.atEndOfMonth();

        List<Medicine> expiringNextMonth = medicineRepository.findByCreatedByAndExpiryDateBetween(currentUser, nextMonthStart, nextMonthEnd);

        Map<String, Object> report = new LinkedHashMap<>();

        report.put("weekStart", weekStart);
        report.put("weekEnd", today);
        report.put("totalUnitsSold", weeklySales.stream().mapToInt(Sale::getQuantity).sum());
        report.put("totalRevenue", weeklySales.stream().map(Sale::getTotalAmount).filter(Objects::nonNull).reduce(java.math.BigDecimal.ZERO, java.math.BigDecimal::add));
        report.put("top5MedicinesSold", top5Medicines);
        report.put("medicinesExpiringNextMonth", expiringNextMonth);

        return report;
    }
}
