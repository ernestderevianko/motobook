package com.motobook.motobook_backend.dto;

import com.motobook.motobook_backend.entity.Review;
import lombok.Data;

import java.time.LocalDateTime;

@Data
public class ReviewDto {
    private Long id;
    private Integer rating;
    private String commentText;
    private String clientFirstName;
    private LocalDateTime createdAt;

    public static ReviewDto fromEntity(Review r) {
        ReviewDto dto = new ReviewDto();
        dto.setId(r.getId());
        dto.setRating(r.getRating());
        dto.setCommentText(r.getCommentText());
        dto.setClientFirstName(r.getClient().getFirstName());
        dto.setCreatedAt(r.getCreatedAt());
        return dto;
    }
}