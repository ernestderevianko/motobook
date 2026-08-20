package com.motobook.motobook_backend.service;

import com.motobook.motobook_backend.dto.*;
import com.motobook.motobook_backend.entity.Role;
import com.motobook.motobook_backend.entity.ServiceCenter;
import com.motobook.motobook_backend.entity.ServiceCenterStatus;
import com.motobook.motobook_backend.entity.User;
import com.motobook.motobook_backend.exception.ConflictException;
import com.motobook.motobook_backend.exception.ForbiddenException;
import com.motobook.motobook_backend.exception.NotFoundException;
import com.motobook.motobook_backend.repository.BookingRepository;
import com.motobook.motobook_backend.repository.ReviewRepository;
import com.motobook.motobook_backend.repository.ServiceCenterRepository;
import com.motobook.motobook_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ServiceCenterRepository serviceCenterRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final ReviewRepository reviewRepository;

    public List<ServiceCenterAdminDto> getPendingServiceCenters() {
        return serviceCenterRepository.findByStatus(ServiceCenterStatus.PENDING)
                .stream().map(ServiceCenterAdminDto::fromEntity).toList();
    }

    @Transactional
    public ServiceCenterAdminDto approveServiceCenter(Long id) {
        ServiceCenter sc = serviceCenterRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Сервісний центр не знайдено"));
        sc.setStatus(ServiceCenterStatus.APPROVED);
        serviceCenterRepository.save(sc);
        return ServiceCenterAdminDto.fromEntity(sc);
    }

    @Transactional
    public ServiceCenterAdminDto rejectServiceCenter(Long id) {
        ServiceCenter sc = serviceCenterRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Сервісний центр не знайдено"));
        sc.setStatus(ServiceCenterStatus.REJECTED);
        serviceCenterRepository.save(sc);
        return ServiceCenterAdminDto.fromEntity(sc);
    }

    public List<UserAdminDto> getUsers(String roleFilter) {
        List<User> users;
        if (roleFilter == null || roleFilter.isBlank()) {
            users = userRepository.findAll();
        } else {
            Role role;
            try {
                role = Role.valueOf(roleFilter);
            } catch (IllegalArgumentException e) {
                throw new ConflictException("Невідома роль: " + roleFilter);
            }
            users = userRepository.findByRoleOrderByCreatedAtDesc(role);
        }
        return users.stream()
                .filter(u -> u.getRole() != Role.ADMIN)
                .map(UserAdminDto::fromEntity).toList();
    }

    @Transactional
    public UserAdminDto blockUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Користувача не знайдено"));
        if (user.getRole() == Role.ADMIN) {
            throw new ForbiddenException("Неможливо заблокувати адміністратора");
        }
        user.setBlocked(true);
        userRepository.save(user);
        return UserAdminDto.fromEntity(user);
    }

    @Transactional
    public UserAdminDto unblockUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Користувача не знайдено"));
        user.setBlocked(false);
        userRepository.save(user);
        return UserAdminDto.fromEntity(user);
    }

    public AdminStatsDto getStats() {
        long activeSC = serviceCenterRepository.findByStatus(ServiceCenterStatus.APPROVED).size();
        long totalBookings = bookingRepository.count();
        LocalDateTime startOfMonth = LocalDateTime.now().withDayOfMonth(1).withHour(0).withMinute(0).withSecond(0);
        long bookingsThisMonth = bookingRepository.countByCreatedAtAfter(startOfMonth);
        Double avgRating = reviewRepository.findOverallAverageRating();
        long totalClients = userRepository.countByRole(Role.CLIENT);

        return new AdminStatsDto(activeSC, totalBookings, bookingsThisMonth,
                avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : 0.0, totalClients);
    }

    @Transactional
    public ServiceCenterAdminDto updateServiceCenter(Long id, ServiceCenterUpdateRequest req) {
        ServiceCenter sc = serviceCenterRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Сервісний центр не знайдено"));
        if (req.getName() != null) sc.setName(req.getName());
        if (req.getAddress() != null) sc.setAddress(req.getAddress());
        if (req.getWorkingHoursStart() != null) sc.setWorkingHoursStart(req.getWorkingHoursStart());
        if (req.getWorkingHoursEnd() != null) sc.setWorkingHoursEnd(req.getWorkingHoursEnd());
        serviceCenterRepository.save(sc);
        return ServiceCenterAdminDto.fromEntity(sc);
    }
}