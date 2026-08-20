package com.motobook.motobook_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "service_slots")
@Getter
@Setter
@NoArgsConstructor
public class ServiceSlot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "service_center_id")
    private ServiceCenter serviceCenter;

    @ManyToOne
    @JoinColumn(name = "mechanic_id")
    private User mechanic; // призначається партнером у Спринті 4

    @Column(name = "start_time")
    private LocalDateTime startTime;

    @Column(name = "end_time")
    private LocalDateTime endTime;

    @Column(name = "max_capacity")
    private int maxCapacity;

    @Column(name = "booked_count")
    private int bookedCount = 0;
}