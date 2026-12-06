package com.example.back_end.service;

import com.example.back_end.entity.Product;
import com.example.back_end.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private RagService ragService;

    @InjectMocks
    private ProductService productService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
    }

    @Test
    void createProductStartsWithDefaultRatingAndNoCustomerReviews() {
        Product product = new Product();
        product.setRating(4.1);
        product.setReviews(12);
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Product created = productService.createProduct(product);

        assertEquals(5.0, created.getRating());
        assertEquals(0, created.getReviews());
    }
}
