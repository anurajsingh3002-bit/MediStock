package com.medistock.inventory.repository;

import com.medistock.inventory.entity.Sale;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface SaleRepository extends JpaRepository<Sale, Long> {

    List<Sale> findByCreatedBy(String createdBy);

    List<Sale> findByCreatedByAndSaleDateBetween(
            String createdBy,
            LocalDate startDate,
            LocalDate endDate
    );
}
