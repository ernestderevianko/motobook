package com.motobook.motobook_backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "booking_notes")
@Getter
@Setter
@NoArgsConstructor
public class BookingNote {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "booking_id")
    private Booking booking;

    @Column(name = "note_text", length = 1000)
    private String noteText;

    @Column(name = "parts_used", length = 500)
    private String partsUsed;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();
}