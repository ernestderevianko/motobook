package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.ServiceCenter;
import lombok.Data;

@Data
public class ServiceCenterAdminDto {
    private Long id;
    private String name;
    private String address;
    private String status;
    private String ownerEmail;

    public static ServiceCenterAdminDto fromEntity(ServiceCenter sc) {
        ServiceCenterAdminDto dto = new ServiceCenterAdminDto();
        dto.setId(sc.getId());
        dto.setName(sc.getName());
        dto.setAddress(sc.getAddress());
        dto.setStatus(sc.getStatus().name());
        dto.setOwnerEmail(sc.getOwner().getEmail());
        return dto;
    }
}