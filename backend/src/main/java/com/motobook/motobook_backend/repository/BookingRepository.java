package com.motobook.motobook_backend.repository;

import com.motobook.motobook_backend.entity.Booking;
import com.motobook.motobook_backend.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByClientIdOrderByCreatedAtDesc(Long clientId);
    boolean existsByMotorcycleIdAndStatusNotIn(Long motorcycleId, List<BookingStatus> statuses);
    List<Booking> findByServiceCenterIdOrderByCreatedAtDesc(Long serviceCenterId);
    List<Booking> findByClientIdAndMotorcycleIdOrderByCreatedAtDesc(Long clientId, Long motorcycleId);
    List<Booking> findByMechanicIdOrderByCreatedAtDesc(Long mechanicId);
    long countByCreatedAtAfter(java.time.LocalDateTime dateTime);
    boolean existsBySlotIdAndStatusNotIn(Long slotId, List<BookingStatus> statuses);
}
