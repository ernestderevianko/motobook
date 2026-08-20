package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.UserProfileDto;
import com.motobook.motobook_backend.dto.UserProfileUpdateRequest;
import com.motobook.motobook_backend.entity.User;
import com.motobook.motobook_backend.exception.NotFoundException;
import com.motobook.motobook_backend.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserRepository userRepository;

    @GetMapping("/me")
    public UserProfileDto getMyProfile(Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new NotFoundException("Користувача не знайдено"));
        return UserProfileDto.fromEntity(user);
    }

    @PutMapping("/me")
    public UserProfileDto updateMyProfile(@Valid @RequestBody UserProfileUpdateRequest req, Authentication auth) {
        User user = userRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new NotFoundException("Користувача не знайдено"));
        if (req.getFirstName() != null && !req.getFirstName().isBlank()) {
            user.setFirstName(req.getFirstName());
        }
        if (req.getLastName() != null && !req.getLastName().isBlank()) {
            user.setLastName(req.getLastName());
        }
        if (req.getPhone() != null) {
            user.setPhone(req.getPhone());
        }
        userRepository.save(user);
        return UserProfileDto.fromEntity(user);
    }
}