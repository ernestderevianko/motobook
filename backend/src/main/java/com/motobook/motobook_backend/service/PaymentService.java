package com.motobook.motobook_backend.service;

import com.motobook.motobook_backend.dto.PaymentDto;
import com.motobook.motobook_backend.dto.PaymentRequest;
import com.motobook.motobook_backend.entity.*;
import com.motobook.motobook_backend.exception.ConflictException;
import com.motobook.motobook_backend.exception.ForbiddenException;
import com.motobook.motobook_backend.exception.NotFoundException;
import com.motobook.motobook_backend.repository.BookingRepository;
import com.motobook.motobook_backend.repository.PaymentRepository;
import com.motobook.motobook_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Random;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final Random random = new Random();

    @Transactional
    public PaymentDto pay(PaymentRequest req, String clientEmail) {
        User client = userRepository.findByEmail(clientEmail).orElseThrow();
        Booking booking = bookingRepository.findById(req.getBookingId())
                .orElseThrow(() -> new NotFoundException("Заявку не знайдено"));

        if (!booking.getClient().getId().equals(client.getId())) {
            throw new ForbiddenException("Це не ваша заявка");
        }
        if (booking.getStatus() != BookingStatus.DONE) {
            throw new ConflictException("Оплата доступна лише для заявок зі статусом «Готово до видачі»");
        }
        if (booking.getConfirmedCost() == null) {
            throw new ConflictException("Вартість ремонту ще не підтверджена");
        }
        if (booking.isPaid()) {
            throw new ConflictException("Ця заявка вже оплачена");
        }

        PaymentMethod method;
        try {
            method = PaymentMethod.valueOf(req.getMethod());
        } catch (IllegalArgumentException e) {
            throw new ConflictException("Невідомий спосіб оплати");
        }

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setClient(client);
        payment.setAmount(booking.getConfirmedCost());
        payment.setMethod(method);
        payment.setTransactionId(UUID.randomUUID().toString());

        // Симуляція платіжного шлюзу: 95% успіху, 5% навмисної відмови для демонстрації обробки помилок
        boolean success = random.nextInt(100) < 95;
        payment.setStatus(success ? PaymentStatus.SUCCESS : PaymentStatus.FAILED);
        paymentRepository.save(payment);

        if (success) {
            booking.setPaid(true);
            bookingRepository.save(booking);
        }

        return PaymentDto.fromEntity(payment);
    }
}