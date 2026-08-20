package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.ServiceSlot;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class SlotDto {
    private Long id;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private int maxCapacity;
    private int bookedCount;

    public static SlotDto fromEntity(ServiceSlot slot) {
        SlotDto dto = new SlotDto();
        dto.setId(slot.getId());
        dto.setStartTime(slot.getStartTime());
        dto.setEndTime(slot.getEndTime());
        dto.setMaxCapacity(slot.getMaxCapacity());
        dto.setBookedCount(slot.getBookedCount());
        return dto;
    }
}