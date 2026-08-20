package com.motobook.motobook_backend.repository;

import com.motobook.motobook_backend.entity.BookingNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingNoteRepository extends JpaRepository<BookingNote, Long> {
    List<BookingNote> findByBookingIdOrderByCreatedAtAsc(Long bookingId);
}