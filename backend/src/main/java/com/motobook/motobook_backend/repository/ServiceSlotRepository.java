package com.motobook.motobook_backend.repository;

import com.motobook.motobook_backend.entity.ServiceSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ServiceSlotRepository extends JpaRepository<ServiceSlot, Long> {

    @Query("SELECT s FROM ServiceSlot s WHERE s.serviceCenter.id = :scId " +
            "AND s.bookedCount < s.maxCapacity AND s.startTime > CURRENT_TIMESTAMP " +
            "ORDER BY s.startTime ASC")
    List<ServiceSlot> findAvailableSlots(@Param("scId") Long serviceCenterId);

    @Modifying
    @Query("UPDATE ServiceSlot s SET s.bookedCount = s.bookedCount + 1 " +
            "WHERE s.id = :slotId AND s.bookedCount < s.maxCapacity")
    int tryReserveSlot(@Param("slotId") Long slotId);
    List<ServiceSlot> findByServiceCenterIdOrderByStartTimeAsc(Long serviceCenterId);
}