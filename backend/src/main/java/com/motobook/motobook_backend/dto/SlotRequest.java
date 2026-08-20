package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class SlotRequest {
    @NotNull(message = "Вкажіть час початку")
    @Future(message = "Час початку має бути в майбутньому")
    private LocalDateTime startTime;

    @NotNull(message = "Вкажіть час завершення")
    private LocalDateTime endTime;

    @NotNull(message = "Вкажіть максимальну кількість місць")
    @Min(value = 1, message = "Максимальна кількість місць має бути не менше 1")
    private Integer maxCapacity;
}