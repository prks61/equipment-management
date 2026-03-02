package com.equipment.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "equipment_types")
@Data
public class EquipmentType {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;
}