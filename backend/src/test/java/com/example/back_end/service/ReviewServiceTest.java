package com.example.back_end.service;

import com.example.back_end.entity.Product;
import com.example.back_end.entity.Review;
import com.example.back_end.repository.OrderRepository;
import com.example.back_end.repository.ProductRepository;
import com.example.back_end.repository.ReviewRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class ReviewServiceTest {

    @Mock
    private ReviewRepository reviewRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private ReviewService reviewService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void updateReviewStatusRecalculatesAverageFromApprovedReviews() {
        Product product = new Product();
        product.setId(7L);
        product.setRating(4.5);
        product.setReviews(9);

        Review review = new Review();
        review.setId(11L);
        review.setProductId(7L);

        when(reviewRepository.findById(11L)).thenReturn(Optional.of(review));
        when(reviewRepository.save(any(Review.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(reviewRepository.getAverageRatingForProduct(7L)).thenReturn(4.25);
        when(reviewRepository.countByProductIdAndStatus(7L, "APPROVED")).thenReturn(2L);
        when(productRepository.findById(7L)).thenReturn(Optional.of(product));

        reviewService.updateReviewStatus(11L, "APPROVED", null);

        assertEquals(4.3, product.getRating());
        assertEquals(2, product.getReviews());
        verify(productRepository).save(product);
    }

    @Test
    void updateReviewStatusResetsRatingWhenNoApprovedReviewsRemain() {
        Product product = new Product();
        product.setId(7L);
        product.setRating(3.2);
        product.setReviews(1);

        Review review = new Review();
        review.setId(11L);
        review.setProductId(7L);

        when(reviewRepository.findById(11L)).thenReturn(Optional.of(review));
        when(reviewRepository.save(any(Review.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(reviewRepository.getAverageRatingForProduct(7L)).thenReturn(null);
        when(reviewRepository.countByProductIdAndStatus(7L, "APPROVED")).thenReturn(0L);
        when(productRepository.findById(7L)).thenReturn(Optional.of(product));

        reviewService.updateReviewStatus(11L, "REJECTED", null);

        assertEquals(5.0, product.getRating());
        assertEquals(0, product.getReviews());
        verify(productRepository).save(product);
    }

    @Test
    void refreshAllProductRatingsReplacesLegacyPlaceholderValues() {
        Product product = new Product();
        product.setId(7L);
        product.setRating(4.2);
        product.setReviews(17);

        when(productRepository.findAll()).thenReturn(List.of(product));
        when(productRepository.findById(7L)).thenReturn(Optional.of(product));
        when(reviewRepository.getAverageRatingForProduct(7L)).thenReturn(null);
        when(reviewRepository.countByProductIdAndStatus(7L, "APPROVED")).thenReturn(0L);

        reviewService.refreshAllProductRatings();

        assertEquals(5.0, product.getRating());
        assertEquals(0, product.getReviews());
        verify(productRepository).save(product);
    }
}
