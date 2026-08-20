package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.BookingDto;
import com.motobook.motobook_backend.dto.BookingRequest;
import com.motobook.motobook_backend.service.BookingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
@RequiredArgsConstructor
public class BookingController {

    private final BookingService bookingService;

    @PostMapping
    public ResponseEntity<BookingDto> create(@Valid @RequestBody BookingRequest req, Authentication auth) {
        return ResponseEntity.status(201).body(bookingService.create(req, auth.getName()));
    }


    @PatchMapping("/{id}/cancel")
    public ResponseEntity<Void> cancel(@PathVariable Long id, Authentication auth) {
        bookingService.cancel(id, auth.getName());
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/confirm-cost")
    public BookingDto confirmCost(@PathVariable Long id, Authentication auth) {
        return bookingService.confirmCost(id, auth.getName());
    }

    @GetMapping("/my")
    public List<BookingDto> myBookings(Authentication auth,
                                       @RequestParam(required = false) Long motorcycleId) {
        return bookingService.myBookings(auth.getName(), motorcycleId);
    }
}