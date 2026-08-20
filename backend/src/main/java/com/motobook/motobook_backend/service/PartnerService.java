package com.motobook.motobook_backend.service;

import com.motobook.motobook_backend.dto.*;
import com.motobook.motobook_backend.entity.*;
import com.motobook.motobook_backend.exception.ConflictException;
import com.motobook.motobook_backend.exception.ForbiddenException;
import com.motobook.motobook_backend.exception.NotFoundException;
import com.motobook.motobook_backend.repository.BookingRepository;
import com.motobook.motobook_backend.repository.ServiceRepository;
import com.motobook.motobook_backend.repository.ServiceSlotRepository;
import com.motobook.motobook_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.motobook.motobook_backend.repository.ServiceCenterRepository;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PartnerService {

    private final ServiceSlotRepository slotRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final ServiceRepository serviceRepository; // додано
    private final PasswordEncoder passwordEncoder;
    private final ServiceCenterRepository serviceCenterRepository;

    // ===== ДОПОМІЖНІ МЕТОДИ =====

    private ServiceCenter getOwnServiceCenter(String partnerEmail) {
        return serviceCenterRepository.findByOwnerEmail(partnerEmail)
                .orElseThrow(() -> new NotFoundException("Сервісний центр не знайдено для цього партнера"));
    }


    // ===== ЗАЯВКИ =====

    public List<BookingDto> getBookings(String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        return bookingRepository.findByServiceCenterIdOrderByCreatedAtDesc(sc.getId())
                .stream().map(BookingDto::fromEntity).toList();
    }

    public BookingDto confirmBooking(Long bookingId, ConfirmBookingRequest req, String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        Booking booking = getOwnBookingOrThrow(bookingId, sc);
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new ConflictException("Підтвердити можна лише заявку зі статусом «Прийом заявки»");
        }
        if (req.getMechanicId() != null) {
            User mechanic = getOwnMechanicOrThrow(req.getMechanicId(), sc);
            booking.setMechanic(mechanic);
        }
        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);
        return BookingDto.fromEntity(booking);
    }

    public BookingDto assignMechanic(Long bookingId, AssignMechanicRequest req, String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        Booking booking = getOwnBookingOrThrow(bookingId, sc);
        User mechanic = getOwnMechanicOrThrow(req.getMechanicId(), sc);
        booking.setMechanic(mechanic);
        bookingRepository.save(booking);
        return BookingDto.fromEntity(booking);
    }

    // ===== МЕХАНІКИ =====

    public List<MechanicDto> getMechanics(String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        return userRepository.findByServiceCenterIdAndRole(sc.getId(), Role.MECHANIC)
                .stream().map(MechanicDto::fromEntity).toList();
    }

    @Transactional
    public MechanicDto createMechanic(CreateMechanicRequest req, String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new ConflictException("Користувач із такою поштою вже зареєстрований");
        }
        User mechanic = new User();
        mechanic.setFirstName(req.getFirstName());
        mechanic.setLastName(req.getLastName());
        mechanic.setEmail(req.getEmail());
        mechanic.setPhone(req.getPhone());
        mechanic.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        mechanic.setRole(Role.MECHANIC);
        mechanic.setServiceCenter(sc);
        userRepository.save(mechanic);
        return MechanicDto.fromEntity(mechanic);
    }

    // ===== СЛОТИ =====

    public List<SlotDto> getSlots(String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        return slotRepository.findByServiceCenterIdOrderByStartTimeAsc(sc.getId())
                .stream().map(SlotDto::fromEntity).toList();
    }

    @Transactional
    public SlotDto createSlot(SlotRequest req, String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        if (req.getStartTime().isAfter(req.getEndTime()) || req.getStartTime().equals(req.getEndTime())) {
            throw new ConflictException("Час початку має бути раніше часу завершення");
        }
        ServiceSlot slot = new ServiceSlot();
        slot.setServiceCenter(sc);
        slot.setStartTime(req.getStartTime());
        slot.setEndTime(req.getEndTime());
        slot.setMaxCapacity(req.getMaxCapacity());
        slot.setBookedCount(0);
        slotRepository.save(slot);
        return SlotDto.fromEntity(slot);
    }

    @Transactional
    public SlotDto updateSlot(Long slotId, SlotRequest req, String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        ServiceSlot slot = getOwnSlotOrThrow(slotId, sc);
        if (req.getStartTime().isAfter(req.getEndTime()) || req.getStartTime().equals(req.getEndTime())) {
            throw new ConflictException("Час початку має бути раніше часу завершення");
        }
        slot.setStartTime(req.getStartTime());
        slot.setEndTime(req.getEndTime());
        slot.setMaxCapacity(req.getMaxCapacity());
        slotRepository.save(slot);
        return SlotDto.fromEntity(slot);
    }

    @Transactional
    public void deleteSlot(Long slotId, String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        ServiceSlot slot = getOwnSlotOrThrow(slotId, sc);
        boolean hasActiveBookings = bookingRepository.existsBySlotIdAndStatusNotIn(
                slotId, List.of(BookingStatus.DONE, BookingStatus.CANCELLED));
        if (hasActiveBookings) {
            throw new ConflictException("Неможливо видалити слот з активними заявками");
        }
        slotRepository.delete(slot);
    }

    // ===== ПОСЛУГИ (НОВИЙ БЛОК) =====

    public List<ServiceDto> getServices(String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        return serviceRepository.findByServiceCenterIdOrderByNameAsc(sc.getId())
                .stream().map(ServiceDto::fromEntity).toList();
    }

    @Transactional
    public ServiceDto createService(ServiceRequest req, String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        // ВИКОРИСТОВУЄМО ПОВНЕ ІМ'Я, ЩОБ УНИКНУТИ КОНФЛІКТУ З АННОТАЦІЄЮ @Service
        com.motobook.motobook_backend.entity.Service service = new com.motobook.motobook_backend.entity.Service();
        service.setName(req.getName());
        service.setPrice(req.getPrice());
        service.setDescription(req.getDescription());
        service.setServiceCenter(sc);
        serviceRepository.save(service);
        return ServiceDto.fromEntity(service);
    }

    @Transactional
    public ServiceDto updateService(Long serviceId, ServiceRequest req, String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        com.motobook.motobook_backend.entity.Service service = getOwnServiceOrThrow(serviceId, sc);
        service.setName(req.getName());
        service.setPrice(req.getPrice());
        service.setDescription(req.getDescription());
        serviceRepository.save(service);
        return ServiceDto.fromEntity(service);
    }

    @Transactional
    public void deleteService(Long serviceId, String partnerEmail) {
        ServiceCenter sc = getOwnServiceCenter(partnerEmail);
        com.motobook.motobook_backend.entity.Service service = getOwnServiceOrThrow(serviceId, sc);
        serviceRepository.delete(service);
    }

    // ===== ПРИВАТНІ МЕТОДИ =====

    private Booking getOwnBookingOrThrow(Long bookingId, ServiceCenter sc) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new NotFoundException("Заявку не знайдено"));
        if (!booking.getServiceCenter().getId().equals(sc.getId())) {
            throw new ForbiddenException("Ця заявка не належить вашому сервісному центру");
        }
        return booking;
    }

    private User getOwnMechanicOrThrow(Long mechanicId, ServiceCenter sc) {
        User mechanic = userRepository.findById(mechanicId)
                .orElseThrow(() -> new NotFoundException("Механіка не знайдено"));
        if (mechanic.getServiceCenter() == null || !mechanic.getServiceCenter().getId().equals(sc.getId())) {
            throw new ForbiddenException("Цей механік не працює у вашому сервісному центрі");
        }
        return mechanic;
    }

    private ServiceSlot getOwnSlotOrThrow(Long slotId, ServiceCenter sc) {
        ServiceSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new NotFoundException("Слот не знайдено"));
        if (!slot.getServiceCenter().getId().equals(sc.getId())) {
            throw new ForbiddenException("Цей слот не належить вашому сервісному центру");
        }
        return slot;
    }

    private com.motobook.motobook_backend.entity.Service getOwnServiceOrThrow(Long serviceId, ServiceCenter sc) {
        com.motobook.motobook_backend.entity.Service service = serviceRepository.findById(serviceId)
                .orElseThrow(() -> new NotFoundException("Послугу не знайдено"));
        if (!service.getServiceCenter().getId().equals(sc.getId())) {
            throw new ForbiddenException("Ця послуга не належить вашому сервісному центру");
        }
        return service;
    }
}