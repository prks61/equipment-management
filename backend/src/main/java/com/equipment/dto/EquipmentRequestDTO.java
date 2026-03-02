package com.equipment.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;

@Data
public class EquipmentRequestDTO {
    @NotBlank(message = "Name is required")
    private String name;

    @NotNull(message = "Type is required")
    private Long typeId;

    @NotBlank(message = "Status is required")
    private String status;

    private LocalDate lastCleanedDate;
}