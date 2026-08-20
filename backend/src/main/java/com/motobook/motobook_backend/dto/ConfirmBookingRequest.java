package com.motobook.motobook_backend.dto;

import lombok.Data;

@Data
public class ConfirmBookingRequest {
    private Long mechanicId; // може бути null — призначимо пізніше окремим запитом
}