package com.equipment.service;

import com.equipment.dto.MaintenanceRequestDTO;
import com.equipment.model.Equipment;
import com.equipment.model.MaintenanceLog;
import com.equipment.repository.EquipmentRepository;
import com.equipment.repository.MaintenanceLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MaintenanceService {

    private final MaintenanceLogRepository maintenanceLogRepository;
    private final EquipmentRepository equipmentRepository;

    @Transactional
    public MaintenanceLog addMaintenanceLog(MaintenanceRequestDTO dto) {
        Equipment equipment = equipmentRepository.findById(dto.getEquipmentId())
                .orElseThrow(() -> new RuntimeException("Equipment not found with id: " + dto.getEquipmentId()));

        // Business Rule: update status to Active and last cleaned date
        equipment.setStatus("Active");
        equipment.setLastCleanedDate(dto.getMaintenanceDate());
        equipmentRepository.save(equipment);

        MaintenanceLog log = new MaintenanceLog();
        log.setEquipment(equipment);
        log.setMaintenanceDate(dto.getMaintenanceDate());
        log.setNotes(dto.getNotes());
        log.setPerformedBy(dto.getPerformedBy());

        return maintenanceLogRepository.save(log);
    }

    public List<MaintenanceLog> getMaintenanceLogs(Long equipmentId) {
        if (!equipmentRepository.existsById(equipmentId)) {
            throw new RuntimeException("Equipment not found with id: " + equipmentId);
        }
        return maintenanceLogRepository.findByEquipmentIdOrderByMaintenanceDateDesc(equipmentId);
    }
}