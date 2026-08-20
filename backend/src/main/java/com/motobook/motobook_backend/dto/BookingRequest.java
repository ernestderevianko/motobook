package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class BookingRequest {
    @NotNull(message = "Оберіть мотоцикл")
    private Long motorcycleId;

    @NotNull(message = "Оберіть час прийому")
    private Long slotId;

    @NotBlank(message = "Опис несправності обов'язковий")
    @Size(min = 10, message = "Опис має містити щонайменше 10 символів")
    private String issueDescription;
}