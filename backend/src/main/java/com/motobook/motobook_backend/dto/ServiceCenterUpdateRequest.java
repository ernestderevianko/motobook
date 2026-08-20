package com.motobook.motobook_backend.dto;

import lombok.Data;

@Data
public class ServiceCenterUpdateRequest {
    private String name;
    private String address;
    private String workingHoursStart;
    private String workingHoursEnd;
}