package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class EstimateCostRequest {
    @NotNull(message = "Вкажіть орієнтовну вартість")
    @DecimalMin(value = "0.0", inclusive = true, message = "Вартість не може бути від'ємною")
    private BigDecimal estimatedCost;
}