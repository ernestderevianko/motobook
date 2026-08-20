package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class BookingNoteRequest {
    @NotBlank(message = "Текст нотатки обов'язковий")
    private String noteText;

    private String partsUsed;
}