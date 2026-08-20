package com.motobook.motobook_backend.controller;

import com.motobook.motobook_backend.dto.ReviewDto;
import com.motobook.motobook_backend.dto.ServiceCenterDetailsDto;
import com.motobook.motobook_backend.dto.ServiceCenterDto;
import com.motobook.motobook_backend.entity.ServiceCenter;
import com.motobook.motobook_backend.entity.ServiceCenterStatus;
import com.motobook.motobook_backend.exception.NotFoundException;
import com.motobook.motobook_backend.repository.ReviewRepository;
import com.motobook.motobook_backend.repository.ServiceCenterRepository;
import com.motobook.motobook_backend.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/service-centers")
@RequiredArgsConstructor
public class ServiceCenterController {

    private final ServiceCenterRepository repository;
    private final ReviewRepository reviewRepository;
    private final ReviewService reviewService;

    @GetMapping
    public Page<ServiceCenterDto> getAll(
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<ServiceCenter> result = (query == null || query.isBlank())
                ? repository.findByStatus(ServiceCenterStatus.APPROVED, pageable)
                : repository.findByStatusAndNameContainingIgnoreCase(ServiceCenterStatus.APPROVED, query, pageable);

        return result.map(sc -> {
            ServiceCenterDto dto = ServiceCenterDto.fromEntity(sc);
            Double avg = reviewRepository.findAverageRating(sc.getId());
            dto.setRating(avg != null ? Math.round(avg * 10.0) / 10.0 : 0.0);
            return dto;
        });
    }

    @GetMapping("/{id}")
    public ServiceCenterDetailsDto getOne(@PathVariable Long id) {
        ServiceCenter sc = repository.findById(id)
                .orElseThrow(() -> new NotFoundException("Сервісний центр не знайдено"));
        return ServiceCenterDetailsDto.fromEntity(sc);
    }

    @GetMapping("/{id}/reviews")
    public List<ReviewDto> getReviews(@PathVariable Long id) {
        return reviewService.getForServiceCenter(id);
    }
}