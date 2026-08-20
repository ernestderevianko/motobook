package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.Service;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ServiceDto {
    private Long id;
    private String name;
    private BigDecimal price;
    private String description;

    public static ServiceDto fromEntity(Service s) {
        ServiceDto dto = new ServiceDto();
        dto.setId(s.getId());
        dto.setName(s.getName());
        dto.setPrice(s.getPrice());
        dto.setDescription(s.getDescription());
        return dto;
    }
}