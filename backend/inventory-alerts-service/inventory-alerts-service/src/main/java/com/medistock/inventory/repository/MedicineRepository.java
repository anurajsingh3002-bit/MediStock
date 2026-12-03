package com.medistock.inventory.repository;

import com.medistock.inventory.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface MedicineRepository extends JpaRepository<Medicine, Long> {

    List<Medicine> findByCreatedBy(String createdBy);

    Optional<Medicine> findByIdAndCreatedBy(Long id, String createdBy);

    List<Medicine> findByCreatedByAndQuantityLessThan(
            String createdBy,
            Integer quantity
    );

    List<Medicine> findByCreatedByAndExpiryDateBetween(
            String createdBy,
            java.time.LocalDate startDate,
            java.time.LocalDate endDate
    );
}
