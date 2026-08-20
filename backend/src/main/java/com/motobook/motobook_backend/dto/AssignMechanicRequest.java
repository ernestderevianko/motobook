package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class AssignMechanicRequest {
    @NotNull(message = "Оберіть механіка")
    private Long mechanicId;
}