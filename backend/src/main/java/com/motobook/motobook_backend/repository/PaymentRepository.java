package com.motobook.motobook_backend.repository;

import com.motobook.motobook_backend.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PaymentRepository extends JpaRepository<Payment, Long> {
}