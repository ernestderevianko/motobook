
package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.BookingDto;
import com.motobook.motobook_backend.dto.BookingNoteDto;
import com.motobook.motobook_backend.dto.BookingNoteRequest;
import com.motobook.motobook_backend.dto.UpdateStatusRequest;
import com.motobook.motobook_backend.service.MechanicService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.motobook.motobook_backend.dto.EstimateCostRequest;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class MechanicController {

    private final MechanicService mechanicService;

    @GetMapping("/api/mechanic/bookings")
    public List<BookingDto> myBookings(Authentication auth) {
        return mechanicService.myBookings(auth.getName());
    }

    // Спільний ендпоінт для партнера і механіка — тому НЕ під /api/mechanic/** і НЕ під /api/partner/**,
    // а прямо під /api/bookings/**, доступ перевіряється всередині сервісу
    @PatchMapping("/api/bookings/{id}/status")
    public BookingDto updateStatus(@PathVariable Long id, @Valid @RequestBody UpdateStatusRequest req,
                                   Authentication auth) {
        return mechanicService.updateStatus(id, req, auth.getName());
    }

    @PostMapping("/api/bookings/{id}/notes")
    public ResponseEntity<BookingNoteDto> addNote(@PathVariable Long id, @Valid @RequestBody BookingNoteRequest req,
                                                  Authentication auth) {
        return ResponseEntity.status(201).body(mechanicService.addNote(id, req, auth.getName()));
    }

    @GetMapping("/api/bookings/{id}/notes")
    public List<BookingNoteDto> getNotes(@PathVariable Long id) {
        return mechanicService.getNotes(id);
    }

    @PatchMapping("/api/bookings/{id}/estimate-cost")
    public BookingDto setEstimatedCost(@PathVariable Long id, @Valid @RequestBody EstimateCostRequest req,
                                       Authentication auth) {
        return mechanicService.setEstimatedCost(id, req, auth.getName());
    }
}