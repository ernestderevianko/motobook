package com.motobook.motobook_backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AdminStatsDto {
    private long activeServiceCenters;
    private long totalBookings;
    private long bookingsThisMonth;
    private double averageRating;
    private long totalClients;
}