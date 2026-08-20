package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.ReviewDto;
import com.motobook.motobook_backend.dto.ReviewRequest;
import com.motobook.motobook_backend.service.ReviewService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    public ResponseEntity<ReviewDto> create(@Valid @RequestBody ReviewRequest req, Authentication auth) {
        return ResponseEntity.status(201).body(reviewService.create(req, auth.getName()));
    }
}