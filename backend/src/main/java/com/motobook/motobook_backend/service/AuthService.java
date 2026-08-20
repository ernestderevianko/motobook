package com.motobook.motobook_backend.service;

import com.motobook.motobook_backend.dto.AuthResponse;
import com.motobook.motobook_backend.dto.RegisterPartnerRequest;
import com.motobook.motobook_backend.dto.RegisterRequest;
import com.motobook.motobook_backend.entity.*;
import com.motobook.motobook_backend.exception.ConflictException;
import com.motobook.motobook_backend.exception.ForbiddenException;
import com.motobook.motobook_backend.exception.NotFoundException;
import com.motobook.motobook_backend.exception.UnauthorizedException;
import com.motobook.motobook_backend.repository.ServiceCenterRepository;
import com.motobook.motobook_backend.repository.UserRepository;
import com.motobook.motobook_backend.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final ServiceCenterRepository serviceCenterRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    // ===== РЕЄСТРАЦІЯ КЛІЄНТА =====
    public AuthResponse register(RegisterRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new ConflictException("Користувач із такою поштою вже зареєстрований");
        }

        User user = new User();
        user.setFirstName(req.getFirstName());
        user.setLastName(req.getLastName());
        user.setEmail(req.getEmail());
        user.setPhone(req.getPhone());
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setRole(Role.CLIENT);

        userRepository.save(user);

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getRole().name());
    }

    // ===== РЕЄСТРАЦІЯ СЕРВІСНОГО ЦЕНТРУ (ПАРТНЕРА) =====
    @Transactional
    public AuthResponse registerPartner(RegisterPartnerRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new ConflictException("Користувач із такою поштою вже зареєстрований");
        }

        // Створюємо користувача з роллю PARTNER
        User user = new User();
        user.setFirstName(req.getFirstName());
        user.setLastName(req.getLastName());
        user.setEmail(req.getEmail());
        user.setPhone(req.getPhone());
        user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        user.setRole(Role.PARTNER);
        userRepository.save(user);

        // Створюємо сервісний центр
        ServiceCenter sc = new ServiceCenter();
        sc.setName(req.getServiceCenterName());
        sc.setAddress(req.getAddress());
        sc.setWorkingHoursStart(req.getWorkingHoursStart());
        sc.setWorkingHoursEnd(req.getWorkingHoursEnd());
        sc.setStatus(ServiceCenterStatus.PENDING);
        sc.setOwner(user);
        serviceCenterRepository.save(sc);

        // Генеруємо токен для партнера (хоча він ще на модерації)
        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getRole().name());
    }

    // ===== ЛОГІН =====
    public AuthResponse login(com.motobook.motobook_backend.dto.LoginRequest req) {
        User user = userRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new NotFoundException("Користувача з таким Email не знайдено"));

        if (user.isBlocked()) {
            throw new ForbiddenException("Обліковий запис заблоковано");
        }

        if (!passwordEncoder.matches(req.getPassword(), user.getPasswordHash())) {
            throw new UnauthorizedException("Неправильний пароль");
        }

        String token = jwtUtil.generateToken(user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getRole().name());
    }
}