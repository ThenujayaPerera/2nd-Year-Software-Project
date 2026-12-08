package com.example.back_end.service;

import com.example.back_end.entity.Product;
import com.example.back_end.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.List;
import java.util.Optional;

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

    @Test
    void updateProductSavesGalleryAndDescriptionImages() {
        Product existing = new Product();
        existing.setId(7L);
        existing.setName("Accessory");
        existing.setPrice(100.0);
        existing.setCategory("Accessories");
        existing.setBrand("NV");

        Product updates = new Product();
        updates.setName("Accessory");
        updates.setPrice(100.0);
        updates.setCategory("Accessories");
        updates.setBrand("NV");
        updates.setStock(5);
        updates.setGalleryImages(List.of("https://images.example/gallery.jpg"));
        updates.setDescriptionImages(List.of("https://images.example/description.jpg"));

        when(productRepository.findById(7L)).thenReturn(Optional.of(existing));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Product updated = productService.updateProduct(7L, updates);

        assertEquals(List.of("https://images.example/gallery.jpg"), updated.getGalleryImages());
        assertEquals(List.of("https://images.example/description.jpg"), updated.getDescriptionImages());
    }
}
