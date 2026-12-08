package com.example.back_end.service;

import com.example.back_end.dto.PurchaseOrderCreateRequest;
import com.example.back_end.dto.PurchaseOrderResponse;
import com.example.back_end.entity.Product;
import com.example.back_end.entity.PurchaseOrder;
import com.example.back_end.entity.PurchaseOrderStatus;
import com.example.back_end.entity.Supplier;
import com.example.back_end.repository.ProductRepository;
import com.example.back_end.repository.PurchaseOrderRepository;
import com.example.back_end.repository.SupplierRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class PurchaseOrderServiceTest {
    @Mock
    private PurchaseOrderRepository purchaseOrderRepository;
    @Mock
    private SupplierRepository supplierRepository;
    @Mock
    private ProductRepository productRepository;

    private PurchaseOrderService purchaseOrderService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        purchaseOrderService = new PurchaseOrderService(
                purchaseOrderRepository, supplierRepository, productRepository);
    }

    @Test
    void creatingDraftPurchaseOrderDoesNotChangeStock() {
        Supplier supplier = supplier(2L);
        Product product = product(3L, 7);
        when(supplierRepository.findById(2L)).thenReturn(Optional.of(supplier));
        when(productRepository.findById(3L)).thenReturn(Optional.of(product));
        when(purchaseOrderRepository.save(any(PurchaseOrder.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        PurchaseOrderResponse response = purchaseOrderService.createPurchaseOrder(
                new PurchaseOrderCreateRequest(2L, 3L, 5, new BigDecimal("12.50")));

        assertEquals(PurchaseOrderStatus.DRAFT, response.status());
        assertEquals(7, product.getStock());
        assertEquals(new BigDecimal("62.50"), response.totalCost());
        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    void receivingPurchaseOrderAddsStockOnlyOnce() {
        Supplier supplier = supplier(2L);
        Product product = product(3L, 7);
        PurchaseOrder purchaseOrder = new PurchaseOrder();
        purchaseOrder.setId(8L);
        purchaseOrder.setSupplierId(supplier.getId());
        purchaseOrder.setSupplierName(supplier.getCompany());
        purchaseOrder.setProductId(product.getId());
        purchaseOrder.setProductName(product.getName());
        purchaseOrder.setQuantity(5);
        purchaseOrder.setUnitCost(new BigDecimal("12.50"));
        purchaseOrder.setStatus(PurchaseOrderStatus.DRAFT);
        when(purchaseOrderRepository.findByIdForUpdate(8L)).thenReturn(Optional.of(purchaseOrder));
        when(productRepository.findByIdForUpdate(3L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(purchaseOrderRepository.save(any(PurchaseOrder.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        purchaseOrderService.receivePurchaseOrder(8L);
        purchaseOrderService.receivePurchaseOrder(8L);

        assertEquals(12, product.getStock());
        assertEquals(PurchaseOrderStatus.RECEIVED, purchaseOrder.getStatus());
        verify(productRepository).save(product);
    }

    private Supplier supplier(Long id) {
        Supplier supplier = new Supplier();
        supplier.setId(id);
        supplier.setCompany("Supplier");
        return supplier;
    }

    private Product product(Long id, int stock) {
        Product product = new Product();
        product.setId(id);
        product.setName("Test product");
        product.setStock(stock);
        return product;
    }
}
