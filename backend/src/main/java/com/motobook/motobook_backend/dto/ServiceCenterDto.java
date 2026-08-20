package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.ServiceCenter;
import lombok.Data;

@Data
public class ServiceCenterDto {
    private Long id;
    private String name;
    private String address;
    private Double rating;

    public static ServiceCenterDto fromEntity(ServiceCenter sc) {
        ServiceCenterDto dto = new ServiceCenterDto();
        dto.setId(sc.getId());
        dto.setName(sc.getName());
        dto.setAddress(sc.getAddress());
        dto.setRating(0.0); // поки заглушка, потім з відгуків
        return dto;
    }
}