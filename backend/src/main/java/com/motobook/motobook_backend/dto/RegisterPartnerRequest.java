package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class RegisterPartnerRequest {
    @NotBlank private String firstName;
    @NotBlank private String lastName;
    @NotBlank private String email;
    @NotBlank private String password;
    private String phone;
    @NotBlank private String serviceCenterName;
    @NotBlank private String address;
    @NotBlank private String workingHoursStart;
    @NotBlank private String workingHoursEnd;
}