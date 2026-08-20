package com.motobook.motobook_backend.service;

import com.motobook.motobook_backend.dto.ReviewDto;
import com.motobook.motobook_backend.dto.ReviewRequest;
import com.motobook.motobook_backend.entity.Booking;
import com.motobook.motobook_backend.entity.BookingStatus;
import com.motobook.motobook_backend.entity.Review;
import com.motobook.motobook_backend.entity.User;
import com.motobook.motobook_backend.exception.ConflictException;
import com.motobook.motobook_backend.exception.ForbiddenException;
import com.motobook.motobook_backend.exception.NotFoundException;
import com.motobook.motobook_backend.repository.BookingRepository;
import com.motobook.motobook_backend.repository.ReviewRepository;
import com.motobook.motobook_backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    @Transactional
    public ReviewDto create(ReviewRequest req, String clientEmail) {
        User client = userRepository.findByEmail(clientEmail).orElseThrow();
        Booking booking = bookingRepository.findById(req.getBookingId())
                .orElseThrow(() -> new NotFoundException("Заявку не знайдено"));

        if (!booking.getClient().getId().equals(client.getId())) {
            throw new ForbiddenException("Це не ваша заявка");
        }
        if (booking.getStatus() != BookingStatus.DONE || !booking.isPaid()) {
            throw new ConflictException("Залишити відгук можна лише для оплаченої заявки зі статусом «Готово до видачі»");
        }
        if (reviewRepository.existsByBookingId(booking.getId())) {
            throw new ConflictException("Відгук для цієї заявки вже залишено");
        }

        Review review = new Review();
        review.setBooking(booking);
        review.setClient(client);
        review.setServiceCenter(booking.getServiceCenter());
        review.setRating(req.getRating());
        review.setCommentText(req.getCommentText());
        reviewRepository.save(review);

        return ReviewDto.fromEntity(review);
    }

    public List<ReviewDto> getForServiceCenter(Long serviceCenterId) {
        return reviewRepository.findByServiceCenterIdOrderByCreatedAtDesc(serviceCenterId)
                .stream().map(ReviewDto::fromEntity).toList();
    }
}