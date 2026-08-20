package com.motobook.motobook_backend.repository;

import com.motobook.motobook_backend.entity.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    boolean existsByBookingId(Long bookingId);
    List<Review> findByServiceCenterIdOrderByCreatedAtDesc(Long serviceCenterId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.serviceCenter.id = :scId")
    Double findAverageRating(@Param("scId") Long serviceCenterId);

    @Query("SELECT AVG(r.rating) FROM Review r")
    Double findOverallAverageRating();
}