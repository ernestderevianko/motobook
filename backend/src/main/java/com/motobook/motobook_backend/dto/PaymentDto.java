package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.Payment;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class PaymentDto {
    private Long id;
    private String status;
    private String transactionId;
    private BigDecimal amount;

    public static PaymentDto fromEntity(Payment p) {
        PaymentDto dto = new PaymentDto();
        dto.setId(p.getId());
        dto.setStatus(p.getStatus().name());
        dto.setTransactionId(p.getTransactionId());
        dto.setAmount(p.getAmount());
        return dto;
    }
}