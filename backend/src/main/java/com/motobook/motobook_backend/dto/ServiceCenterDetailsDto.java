package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.Service;
import com.motobook.motobook_backend.entity.ServiceCenter;
import lombok.Data;

import java.util.List;
import java.util.stream.Collectors;

@Data
public class ServiceCenterDetailsDto {
    private Long id;
    private String name;
    private String address;
    private String workingHours;
    private List<ServiceDto> services;

    public static ServiceCenterDetailsDto fromEntity(ServiceCenter sc) {
        ServiceCenterDetailsDto dto = new ServiceCenterDetailsDto();
        dto.setId(sc.getId());
        dto.setName(sc.getName());
        dto.setAddress(sc.getAddress());
        dto.setWorkingHours(sc.getWorkingHoursStart() + " - " + sc.getWorkingHoursEnd());
        dto.setServices(sc.getServices().stream()
                .map(ServiceDto::fromEntity)
                .collect(Collectors.toList()));
        return dto;
    }

    @Data
    public static class ServiceDto {
        private Long id;
        private String name;
        private String price;
        private String description;

        public static ServiceDto fromEntity(Service service) {
            ServiceDto dto = new ServiceDto();
            dto.setId(service.getId());
            dto.setName(service.getName());
            dto.setPrice(service.getPrice().toString());
            dto.setDescription(service.getDescription());
            return dto;
        }
    }
}