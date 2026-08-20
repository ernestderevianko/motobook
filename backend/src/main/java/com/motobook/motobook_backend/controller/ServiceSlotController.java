package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.SlotDto;
import com.motobook.motobook_backend.repository.ServiceSlotRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/service-centers")
@RequiredArgsConstructor
public class ServiceSlotController {
    private final ServiceSlotRepository slotRepository;

    @GetMapping("/{id}/slots")
    public List<SlotDto> getSlots(@PathVariable Long id) {
        return slotRepository.findAvailableSlots(id).stream()
                .map(SlotDto::fromEntity).toList();
    }
}