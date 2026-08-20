package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class UpdateStatusRequest {
    @NotBlank(message = "Вкажіть новий статус")
    private String status; // CONFIRMED / REPAIR / TESTING / DONE
}