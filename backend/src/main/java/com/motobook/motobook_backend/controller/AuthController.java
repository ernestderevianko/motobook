package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.AuthResponse;
import com.motobook.motobook_backend.dto.RegisterRequest;
import com.motobook.motobook_backend.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.motobook.motobook_backend.dto.LoginRequest;
import com.motobook.motobook_backend.dto.RegisterPartnerRequest;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.register(req));
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @PostMapping("/register-partner")
    public ResponseEntity<AuthResponse> registerPartner(@Valid @RequestBody RegisterPartnerRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registerPartner(req));
    }
}