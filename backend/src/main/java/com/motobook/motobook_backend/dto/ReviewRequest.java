package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReviewRequest {
    @NotNull(message = "Вкажіть заявку")
    private Long bookingId;

    @NotNull(message = "Вкажіть оцінку")
    @Min(value = 1, message = "Мінімальна оцінка — 1")
    @Max(value = 5, message = "Максимальна оцінка — 5")
    private Integer rating;

    private String commentText;
}