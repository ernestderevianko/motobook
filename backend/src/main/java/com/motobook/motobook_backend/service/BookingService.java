package com.motobook.motobook_backend.service;

import com.motobook.motobook_backend.dto.BookingDto;
import com.motobook.motobook_backend.dto.BookingRequest;
import com.motobook.motobook_backend.entity.*;
import com.motobook.motobook_backend.exception.ConflictException;
import com.motobook.motobook_backend.exception.ForbiddenException;
import com.motobook.motobook_backend.exception.NotFoundException;
import com.motobook.motobook_backend.repository.BookingRepository;
import com.motobook.motobook_backend.repository.MotorcycleRepository;
import com.motobook.motobook_backend.repository.ServiceSlotRepository;
import com.motobook.motobook_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final ServiceSlotRepository slotRepository;
    private final MotorcycleRepository motorcycleRepository;
    private final UserRepository userRepository;

    @Transactional
    public BookingDto create(BookingRequest req, String clientEmail) {
        User client = userRepository.findByEmail(clientEmail).orElseThrow();

        Motorcycle motorcycle = motorcycleRepository.findById(req.getMotorcycleId())
                .orElseThrow(() -> new NotFoundException("Мотоцикл не знайдено"));
        if (!motorcycle.getClient().getId().equals(client.getId())) {
            throw new ForbiddenException("Це не ваш мотоцикл");
        }

        ServiceSlot slot = slotRepository.findById(req.getSlotId())
                .orElseThrow(() -> new NotFoundException("Слот не знайдено"));

        int updated = slotRepository.tryReserveSlot(slot.getId());
        if (updated == 0) {
            throw new ConflictException("На жаль, це місце щойно зайняли, оберіть інший час");
        }

        Booking booking = new Booking();
        booking.setClient(client);
        booking.setMotorcycle(motorcycle);
        booking.setSlot(slot);
        booking.setServiceCenter(slot.getServiceCenter());
        booking.setIssueDescription(req.getIssueDescription());
        bookingRepository.save(booking);

        return BookingDto.fromEntity(booking);
    }

    public List<BookingDto> myBookings(String clientEmail, Long motorcycleId) {
        User client = userRepository.findByEmail(clientEmail)
                .orElseThrow(() -> new NotFoundException("Користувача не знайдено"));
        List<Booking> bookings;
        if (motorcycleId != null) {
            bookings = bookingRepository.findByClientIdAndMotorcycleIdOrderByCreatedAtDesc(
                    client.getId(), motorcycleId);
        } else {
            bookings = bookingRepository.findByClientIdOrderByCreatedAtDesc(client.getId());
        }
        return bookings.stream().map(BookingDto::fromEntity).toList();
    }

    @Transactional
    public void cancel(Long bookingId, String clientEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NotFoundException("Заявку не знайдено"));

        if (!booking.getClient().getEmail().equals(clientEmail)) {
            throw new ForbiddenException("Це не ваша заявка");
        }
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ConflictException("Заявку неможливо скасувати після підтвердження сервісним центром");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        ServiceSlot slot = booking.getSlot();
        slot.setBookedCount(Math.max(0, slot.getBookedCount() - 1));
        slotRepository.save(slot);
    }

    @Transactional
    public BookingDto confirmCost(Long bookingId, String clientEmail) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NotFoundException("Заявку не знайдено"));

        if (!booking.getClient().getEmail().equals(clientEmail)) {
            throw new ForbiddenException("Це не ваша заявка");
        }
        if (booking.getEstimatedCost() == null) {
            throw new ConflictException("Орієнтовна вартість ще не вказана сервісним центром");
        }
        if (booking.getConfirmedCost() != null) {
            throw new ConflictException("Вартість вже підтверджено");
        }

        booking.setConfirmedCost(booking.getEstimatedCost());
        bookingRepository.save(booking);
        return BookingDto.fromEntity(booking);
    }
}