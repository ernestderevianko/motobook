package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.Booking;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class BookingDto {
    private Long id;
    private String status;
    private String issueDescription;
    private BigDecimal estimatedCost;
    private BigDecimal confirmedCost;
    private LocalDateTime createdAt;

    private String motorcycleBrand;
    private String motorcycleModel;
    private String serviceCenterName;
    private LocalDateTime slotStartTime;
    private boolean paid;

    // ===== ПОЛЯ ДЛЯ МЕХАНІКА =====
    private Long mechanicId;
    private String mechanicFirstName;
    private String mechanicLastName;

    public static BookingDto fromEntity(Booking b) {
        BookingDto dto = new BookingDto();
        dto.setId(b.getId());
        dto.setStatus(b.getStatus().name());
        dto.setIssueDescription(b.getIssueDescription());
        dto.setEstimatedCost(b.getEstimatedCost());
        dto.setConfirmedCost(b.getConfirmedCost());
        dto.setCreatedAt(b.getCreatedAt());
        dto.setPaid(b.isPaid());
        dto.setMotorcycleBrand(b.getMotorcycle().getBrand());
        dto.setMotorcycleModel(b.getMotorcycle().getModel());
        dto.setServiceCenterName(b.getServiceCenter().getName());
        dto.setSlotStartTime(b.getSlot().getStartTime());

        // Заповнюємо дані механіка, якщо він призначений
        if (b.getMechanic() != null) {
            dto.setMechanicId(b.getMechanic().getId());
            dto.setMechanicFirstName(b.getMechanic().getFirstName());
            dto.setMechanicLastName(b.getMechanic().getLastName());
        }

        return dto;
    }
}