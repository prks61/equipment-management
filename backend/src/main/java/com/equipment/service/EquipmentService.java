package com.equipment.service;

import com.equipment.dto.EquipmentRequestDTO;
import com.equipment.exception.BusinessException;
import com.equipment.model.Equipment;
import com.equipment.model.EquipmentType;
import com.equipment.repository.EquipmentRepository;
import com.equipment.repository.EquipmentTypeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class EquipmentService {

    private final EquipmentRepository equipmentRepository;
    private final EquipmentTypeRepository equipmentTypeRepository;

    public List<Equipment> getAllEquipment() {
        return equipmentRepository.findAll();
    }

    public Equipment createEquipment(EquipmentRequestDTO dto) {
        validateActiveStatus(dto.getStatus(), dto.getLastCleanedDate());

        EquipmentType type = equipmentTypeRepository.findById(dto.getTypeId())
                .orElseThrow(() -> new RuntimeException("Equipment type not found"));

        Equipment equipment = new Equipment();
        equipment.setName(dto.getName());
        equipment.setType(type);
        equipment.setStatus(dto.getStatus());
        equipment.setLastCleanedDate(dto.getLastCleanedDate());

        return equipmentRepository.save(equipment);
    }

    public Equipment updateEquipment(Long id, EquipmentRequestDTO dto) {
        Equipment equipment = equipmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Equipment not found with id: " + id));

        validateActiveStatus(dto.getStatus(), dto.getLastCleanedDate());

        EquipmentType type = equipmentTypeRepository.findById(dto.getTypeId())
                .orElseThrow(() -> new RuntimeException("Equipment type not found"));

        equipment.setName(dto.getName());
        equipment.setType(type);
        equipment.setStatus(dto.getStatus());
        equipment.setLastCleanedDate(dto.getLastCleanedDate());

        return equipmentRepository.save(equipment);
    }

    public void deleteEquipment(Long id) {
        if (!equipmentRepository.existsById(id)) {
            throw new RuntimeException("Equipment not found with id: " + id);
        }
        equipmentRepository.deleteById(id);
    }

    public List<EquipmentType> getAllTypes() {
        return equipmentTypeRepository.findAll();
    }

    private void validateActiveStatus(String status, LocalDate lastCleanedDate) {
        if ("Active".equals(status)) {
            if (lastCleanedDate == null) {
                throw new BusinessException(
                    "Equipment cannot be marked as Active without a Last Cleaned Date.");
            }
            if (lastCleanedDate.isBefore(LocalDate.now().minusDays(30))) {
                throw new BusinessException(
                    "Equipment cannot be marked as Active because the Last Cleaned Date is older than 30 days.");
            }
        }
    }
}