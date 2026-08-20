package com.motobook.motobook_backend.repository;

import com.motobook.motobook_backend.entity.ServiceCenter;
import com.motobook.motobook_backend.entity.ServiceCenterStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ServiceCenterRepository extends JpaRepository<ServiceCenter, Long> {
    Page<ServiceCenter> findByStatus(ServiceCenterStatus status, Pageable pageable);
    Page<ServiceCenter> findByStatusAndNameContainingIgnoreCase(
            ServiceCenterStatus status, String query, Pageable pageable);
    java.util.List<ServiceCenter> findByStatus(ServiceCenterStatus status);
    java.util.Optional<ServiceCenter> findByOwnerEmail(String ownerEmail);
}
