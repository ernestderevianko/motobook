package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.PaymentDto;
import com.motobook.motobook_backend.dto.PaymentRequest;
import com.motobook.motobook_backend.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping
    public ResponseEntity<PaymentDto> pay(@Valid @RequestBody PaymentRequest req, Authentication auth) {
        // Навіть якщо симуляція повернула FAILED — це не серверна помилка, а бізнес-результат.
        // Тому завжди 200, а фронтенд дивиться на поле status усередині відповіді.
        return ResponseEntity.ok(paymentService.pay(req, auth.getName()));
    }
}