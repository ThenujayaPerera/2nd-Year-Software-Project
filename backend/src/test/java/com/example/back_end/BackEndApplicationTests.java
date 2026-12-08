package com.example.back_end;

import com.example.back_end.entity.Product;
import com.example.back_end.repository.ProductRepository;
import com.example.back_end.service.ProductService;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Assertions;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
class BackEndApplicationTests {

    @Autowired
    private ProductService productService;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void contextLoads() {
        // Context loading test
        // This test verifies that the Spring context can be initialized
    }

    @Test
    @Transactional
    void creatingProductInvalidatesCachedCatalog() {
        productService.getAllProducts();

        Product product = new Product();
        product.setName("Cache invalidation test product");
        product.setPrice(1.0);
        product.setCategory("Accessories");
        product.setBrand("NV");

        Product created = productService.createProduct(product);

        Assertions.assertTrue(productService.getAllProducts().stream()
                .anyMatch(existing -> existing.getId().equals(created.getId())));
    }

    @Test
    @Transactional
    void updatingProductPersistsGalleryAndDescriptionImages() {
        Product original = new Product();
        original.setName("Image persistence test product");
        original.setPrice(1.0);
        original.setCategory("Accessories");
        original.setBrand("NV");
        Product saved = productRepository.saveAndFlush(original);

        Product updates = new Product();
        updates.setName(saved.getName());
        updates.setPrice(saved.getPrice());
        updates.setCategory(saved.getCategory());
        updates.setBrand(saved.getBrand());
        updates.setStock(saved.getStock());
        updates.setGalleryImages(java.util.List.of("https://images.example/gallery.jpg"));
        updates.setDescriptionImages(java.util.List.of("https://images.example/description.jpg"));

        productService.updateProduct(saved.getId(), updates);
        entityManager.flush();
        entityManager.clear();

        Product persisted = productRepository.findById(saved.getId()).orElseThrow();
        Assertions.assertEquals(java.util.List.of("https://images.example/gallery.jpg"), persisted.getGalleryImages());
        Assertions.assertEquals(java.util.List.of("https://images.example/description.jpg"), persisted.getDescriptionImages());
    }

}
