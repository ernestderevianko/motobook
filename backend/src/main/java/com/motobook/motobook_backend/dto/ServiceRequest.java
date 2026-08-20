package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class ServiceRequest {
    @NotBlank(message = "Назва послуги обов'язкова")
    private String name;

    @NotNull(message = "Ціна обов'язкова")
    @DecimalMin(value = "0.0", inclusive = true, message = "Ціна не може бути від'ємною")
    private BigDecimal price;

    private String description;
}