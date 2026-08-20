package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.MotorcycleDto;
import com.motobook.motobook_backend.dto.MotorcycleRequest;
import com.motobook.motobook_backend.entity.BookingStatus;
import com.motobook.motobook_backend.entity.Motorcycle;
import com.motobook.motobook_backend.entity.User;
import com.motobook.motobook_backend.exception.ConflictException;
import com.motobook.motobook_backend.exception.ForbiddenException;
import com.motobook.motobook_backend.exception.NotFoundException;
import com.motobook.motobook_backend.repository.BookingRepository;
import com.motobook.motobook_backend.repository.MotorcycleRepository;
import com.motobook.motobook_backend.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/motorcycles")
@RequiredArgsConstructor
public class MotorcycleController {

    private final MotorcycleRepository repository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;

    @PostMapping
    public ResponseEntity<MotorcycleDto> create(@Valid @RequestBody MotorcycleRequest req,
                                                Authentication auth) {
        User client = userRepository.findByEmail(auth.getName()).orElseThrow();
        Motorcycle m = new Motorcycle();
        m.setClient(client);
        m.setBrand(req.getBrand());
        m.setModel(req.getModel());
        m.setYear(req.getYear());
        m.setVin(req.getVin());
        repository.save(m);
        return ResponseEntity.status(201).body(MotorcycleDto.fromEntity(m));
    }

    @GetMapping
    public List<MotorcycleDto> myMotorcycles(Authentication auth) {
        User client = userRepository.findByEmail(auth.getName()).orElseThrow();
        return repository.findByClientId(client.getId()).stream()
                .map(MotorcycleDto::fromEntity).toList();
    }

    @PutMapping("/{id}")
    public MotorcycleDto update(@PathVariable Long id, @Valid @RequestBody MotorcycleRequest req,
                                Authentication auth) {
        User client = userRepository.findByEmail(auth.getName()).orElseThrow();
        Motorcycle m = repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Мотоцикл не знайдено"));

        if (!m.getClient().getId().equals(client.getId())) {
            throw new ForbiddenException("Це не ваш мотоцикл");
        }

        m.setBrand(req.getBrand());
        m.setModel(req.getModel());
        m.setYear(req.getYear());
        m.setVin(req.getVin());
        repository.save(m);
        return MotorcycleDto.fromEntity(m);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        User client = userRepository.findByEmail(auth.getName()).orElseThrow();
        Motorcycle m = repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Мотоцикл не знайдено"));

        if (!m.getClient().getId().equals(client.getId())) {
            throw new ForbiddenException("Це не ваш мотоцикл");
        }

        boolean hasActiveBooking = bookingRepository.existsByMotorcycleIdAndStatusNotIn(
                id, List.of(BookingStatus.DONE, BookingStatus.CANCELLED));

        if (hasActiveBooking) {
            throw new ConflictException("Неможливо видалити мотоцикл з активною заявкою на обслуговування");
        }

        repository.delete(m);
        return ResponseEntity.noContent().build();
    }
}