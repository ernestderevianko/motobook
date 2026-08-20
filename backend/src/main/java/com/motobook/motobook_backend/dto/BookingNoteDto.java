package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.BookingNote;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class BookingNoteDto {
    private Long id;
    private String noteText;
    private String partsUsed;
    private LocalDateTime createdAt;

    public static BookingNoteDto fromEntity(BookingNote n) {
        BookingNoteDto dto = new BookingNoteDto();
        dto.setId(n.getId());
        dto.setNoteText(n.getNoteText());
        dto.setPartsUsed(n.getPartsUsed());
        dto.setCreatedAt(n.getCreatedAt());
        return dto;
    }
}