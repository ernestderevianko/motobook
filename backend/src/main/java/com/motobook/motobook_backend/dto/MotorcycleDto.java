package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.Motorcycle;
import lombok.Data;

@Data
public class MotorcycleDto {
    private Long id;
    private String brand;
    private String model;
    private Integer year;
    private String vin;

    public static MotorcycleDto fromEntity(Motorcycle m) {
        MotorcycleDto dto = new MotorcycleDto();
        dto.setId(m.getId());
        dto.setBrand(m.getBrand());
        dto.setModel(m.getModel());
        dto.setYear(m.getYear());
        dto.setVin(m.getVin());
        return dto;
    }
}