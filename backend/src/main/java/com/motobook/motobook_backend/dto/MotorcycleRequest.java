package com.motobook.motobook_backend.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class MotorcycleRequest {
    @NotBlank
    private String brand;

    @NotBlank
    private String model;

    @Min(1980)
    @Max(2026)
    private Integer year;

    @Size(min = 17, max = 17)
    private String vin;
}