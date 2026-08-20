package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PaymentRequest {
    @NotNull(message = "Вкажіть заявку")
    private Long bookingId;

    @NotBlank(message = "Оберіть спосіб оплати")
    private String method; // CARD / APPLE_PAY / GOOGLE_PAY
}