package com.motobook.motobook_backend.repository;

import com.motobook.motobook_backend.entity.Motorcycle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MotorcycleRepository extends JpaRepository<Motorcycle, Long> {
    List<Motorcycle> findByClientId(Long clientId);
}