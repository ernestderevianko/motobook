package com.motobook.motobook_backend.repository;

import com.motobook.motobook_backend.entity.Role;
import com.motobook.motobook_backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findByServiceCenterIdAndRole(Long serviceCenterId, Role role);
    List<User> findByRoleOrderByCreatedAtDesc(Role role);
    long countByRole(Role role);
}