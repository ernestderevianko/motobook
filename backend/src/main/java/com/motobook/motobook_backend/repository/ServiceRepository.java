package com.motobook.motobook_backend.repository;


import com.motobook.motobook_backend.entity.Service;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceRepository extends JpaRepository<Service, Long> {
    List<Service> findByServiceCenterIdOrderByNameAsc(Long serviceCenterId);
}
