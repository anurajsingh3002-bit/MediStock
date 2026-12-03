package com.medistock.inventory.service;

import com.medistock.inventory.entity.Medicine;
import com.medistock.inventory.repository.MedicineRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class MedicineService {

    private final MedicineRepository medicineRepository;

    public MedicineService(MedicineRepository medicineRepository) {
        this.medicineRepository = medicineRepository;
    }

    public Medicine addMedicine(Medicine medicine, String currentUser) {
        medicine.setCreatedBy(currentUser);
        return medicineRepository.save(medicine);
    }

    public List<Medicine> getAllMedicines(String currentUser) {
        return medicineRepository.findByCreatedBy(currentUser);
    }

    public Medicine getMedicineById(Long id, String currentUser) {
        return medicineRepository.findByIdAndCreatedBy(id, currentUser)
                .orElseThrow(() -> new IllegalArgumentException("Medicine not found with id: " + id));
    }

    public Medicine updateMedicine(Long id, Medicine updatedMedicine, String currentUser) {

        Medicine existingMedicine = getMedicineById(id, currentUser);

        existingMedicine.setName(updatedMedicine.getName());
        existingMedicine.setQuantity(updatedMedicine.getQuantity());
        existingMedicine.setExpiryDate(updatedMedicine.getExpiryDate());

        return medicineRepository.save(existingMedicine);
    }

    public void deleteMedicine(Long id, String currentUser) {
        Medicine existingMedicine = getMedicineById(id, currentUser);
        medicineRepository.delete(existingMedicine);
    }
}
