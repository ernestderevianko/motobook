package com.motobook.motobook_backend.service;

import com.motobook.motobook_backend.dto.*;
import com.motobook.motobook_backend.entity.Booking;
import com.motobook.motobook_backend.entity.BookingNote;
import com.motobook.motobook_backend.entity.BookingStatus;
import com.motobook.motobook_backend.entity.User;
import com.motobook.motobook_backend.exception.ConflictException;
import com.motobook.motobook_backend.exception.ForbiddenException;
import com.motobook.motobook_backend.exception.NotFoundException;
import com.motobook.motobook_backend.repository.BookingNoteRepository;
import com.motobook.motobook_backend.repository.BookingRepository;
import com.motobook.motobook_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class MechanicService {

    private final BookingRepository bookingRepository;
    private final BookingNoteRepository noteRepository;
    private final UserRepository userRepository;

    // Кожному статусу відповідає РІВНО один дозволений наступний крок
    private static final Map<BookingStatus, BookingStatus> NEXT_STATUS = new EnumMap<>(BookingStatus.class);
    static {
        NEXT_STATUS.put(BookingStatus.CONFIRMED, BookingStatus.REPAIR);
        NEXT_STATUS.put(BookingStatus.REPAIR, BookingStatus.TESTING);
        NEXT_STATUS.put(BookingStatus.TESTING, BookingStatus.DONE);
    }

    public List<BookingDto> myBookings(String mechanicEmail) {
        User mechanic = userRepository.findByEmail(mechanicEmail).orElseThrow();
        return bookingRepository.findByMechanicIdOrderByCreatedAtDesc(mechanic.getId())
                .stream().map(BookingDto::fromEntity).toList();
    }

    // Використовується і партнером, і механіком — тому не в PartnerService
    public BookingDto updateStatus(Long bookingId, UpdateStatusRequest req, String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NotFoundException("Заявку не знайдено"));

        boolean isOwnerPartner = booking.getServiceCenter().getOwner().getId().equals(user.getId());
        boolean isAssignedMechanic = booking.getMechanic() != null
                && booking.getMechanic().getId().equals(user.getId());

        if (!isOwnerPartner && !isAssignedMechanic) {
            throw new ForbiddenException("У вас немає доступу до цієї заявки");
        }

        BookingStatus requestedStatus;
        try {
            requestedStatus = BookingStatus.valueOf(req.getStatus());
        } catch (IllegalArgumentException e) {
            throw new ConflictException("Невідомий статус: " + req.getStatus());
        }

        if (booking.getStatus() == BookingStatus.CONFIRMED && requestedStatus == BookingStatus.REPAIR
                && booking.getConfirmedCost() == null) {
            throw new ConflictException("Клієнт ще не підтвердив вартість ремонту");
        }

        BookingStatus expectedNext = NEXT_STATUS.get(booking.getStatus());
        if (expectedNext == null || expectedNext != requestedStatus) {
            throw new ConflictException(
                    "Неприпустимий перехід статусу: з «" + booking.getStatus() + "» можна перейти лише в «"
                            + (expectedNext != null ? expectedNext : "немає наступного статусу") + "»");
        }

        booking.setStatus(requestedStatus);
        bookingRepository.save(booking);
        return BookingDto.fromEntity(booking);
    }

    public BookingNoteDto addNote(Long bookingId, BookingNoteRequest req, String mechanicEmail) {
        User mechanic = userRepository.findByEmail(mechanicEmail).orElseThrow();
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NotFoundException("Заявку не знайдено"));

        if (booking.getMechanic() == null || !booking.getMechanic().getId().equals(mechanic.getId())) {
            throw new ForbiddenException("Ця заявка не призначена вам");
        }

        BookingNote note = new BookingNote();
        note.setBooking(booking);
        note.setNoteText(req.getNoteText());
        note.setPartsUsed(req.getPartsUsed());
        noteRepository.save(note);

        return BookingNoteDto.fromEntity(note);
    }

    public List<BookingNoteDto> getNotes(Long bookingId) {
        return noteRepository.findByBookingIdOrderByCreatedAtAsc(bookingId)
                .stream().map(BookingNoteDto::fromEntity).toList();
    }
    public BookingDto setEstimatedCost(Long bookingId, EstimateCostRequest req, String userEmail) {
        User user = userRepository.findByEmail(userEmail).orElseThrow();
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NotFoundException("Заявку не знайдено"));

        boolean isOwnerPartner = booking.getServiceCenter().getOwner().getId().equals(user.getId());
        boolean isAssignedMechanic = booking.getMechanic() != null
                && booking.getMechanic().getId().equals(user.getId());

        if (!isOwnerPartner && !isAssignedMechanic) {
            throw new ForbiddenException("У вас немає доступу до цієї заявки");
        }

        if (booking.getStatus() != BookingStatus.CONFIRMED) {
            throw new ConflictException("Вартість можна вказати лише на етапі діагностики (статус «Діагностика»)");
        }

        booking.setEstimatedCost(req.getEstimatedCost());
        bookingRepository.save(booking);
        return BookingDto.fromEntity(booking);
    }

}
