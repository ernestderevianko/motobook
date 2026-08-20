package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.*;
import com.motobook.motobook_backend.service.PartnerService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/partner")
@RequiredArgsConstructor
public class PartnerController {

    private final PartnerService partnerService;

    @GetMapping("/bookings")
    public List<BookingDto> getBookings(Authentication auth) {
        return partnerService.getBookings(auth.getName());
    }

    @GetMapping("/mechanics")
    public List<MechanicDto> getMechanics(Authentication auth) {
        return partnerService.getMechanics(auth.getName());
    }

    @PostMapping("/mechanics")
    public ResponseEntity<MechanicDto> createMechanic(@Valid @RequestBody CreateMechanicRequest req,
                                                      Authentication auth) {
        return ResponseEntity.status(201).body(partnerService.createMechanic(req, auth.getName()));
    }

    @PatchMapping("/bookings/{id}/confirm")
    public BookingDto confirm(@PathVariable Long id, @RequestBody ConfirmBookingRequest req, Authentication auth) {
        return partnerService.confirmBooking(id, req, auth.getName());
    }

    @PatchMapping("/bookings/{id}/assign-mechanic")
    public BookingDto assignMechanic(@PathVariable Long id, @Valid @RequestBody AssignMechanicRequest req,
                                     Authentication auth) {
        return partnerService.assignMechanic(id, req, auth.getName());
    }

    @GetMapping("/slots")
    public List<SlotDto> getSlots(Authentication auth) {
        System.out.println("✅ getSlots called, auth: " + (auth != null ? auth.getName() : "null"));
        return partnerService.getSlots(auth.getName());
    }

    @PostMapping("/slots")
    public ResponseEntity<SlotDto> createSlot(@Valid @RequestBody SlotRequest req, Authentication auth) {
        return ResponseEntity.status(201).body(partnerService.createSlot(req, auth.getName()));
    }

    @PutMapping("/slots/{id}")
    public SlotDto updateSlot(@PathVariable Long id, @Valid @RequestBody SlotRequest req, Authentication auth) {
        return partnerService.updateSlot(id, req, auth.getName());
    }

    @DeleteMapping("/slots/{id}")
    public ResponseEntity<Void> deleteSlot(@PathVariable Long id, Authentication auth) {
        partnerService.deleteSlot(id, auth.getName());
        return ResponseEntity.noContent().build();
    }


    @GetMapping("/services")
    public List<ServiceDto> getServices(Authentication auth) {
        return partnerService.getServices(auth.getName());
    }

    @PostMapping("/services")
    public ResponseEntity<ServiceDto> createService(@Valid @RequestBody ServiceRequest req, Authentication auth) {
        return ResponseEntity.status(201).body(partnerService.createService(req, auth.getName()));
    }

    @PutMapping("/services/{id}")
    public ServiceDto updateService(@PathVariable Long id, @Valid @RequestBody ServiceRequest req, Authentication auth) {
        return partnerService.updateService(id, req, auth.getName());
    }

    @DeleteMapping("/services/{id}")
    public ResponseEntity<Void> deleteService(@PathVariable Long id, Authentication auth) {
        partnerService.deleteService(id, auth.getName());
        return ResponseEntity.noContent().build();
    }
}