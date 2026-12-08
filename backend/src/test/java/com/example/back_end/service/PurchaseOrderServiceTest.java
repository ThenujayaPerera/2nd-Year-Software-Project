package com.example.back_end.service;

import com.example.back_end.dto.PurchaseOrderCreateRequest;
import com.example.back_end.dto.PurchaseOrderResponse;
import com.example.back_end.entity.Product;
import com.example.back_end.entity.PurchaseOrder;
import com.example.back_end.entity.PurchaseOrderStatus;
import com.example.back_end.entity.ShopDetails;
import com.example.back_end.entity.Supplier;
import com.example.back_end.repository.ProductRepository;
import com.example.back_end.repository.PurchaseOrderRepository;
import com.example.back_end.repository.ShopDetailsRepository;
import com.example.back_end.repository.SupplierRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.math.BigDecimal;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.contains;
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
    @Mock
    private ShopDetailsRepository shopDetailsRepository;
    @Mock
    private SmsService smsService;

    private PurchaseOrderService purchaseOrderService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        purchaseOrderService = new PurchaseOrderService(
                purchaseOrderRepository, supplierRepository, productRepository,
                shopDetailsRepository, smsService);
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

    @Test
    void supplierNotificationIncludesPurchaseOrderAndShopDetails() {
        PurchaseOrder purchaseOrder = purchaseOrder(8L, 2L);
        Supplier supplier = supplier(2L);
        supplier.setName("Supplier Contact");
        supplier.setPhone("0771234567");
        ShopDetails shop = new ShopDetails();
        shop.setShopName("Test Shop");
        shop.setHotline("0111234567");
        shop.setAddress("1 Test Road");
        when(purchaseOrderRepository.findById(8L)).thenReturn(Optional.of(purchaseOrder));
        when(supplierRepository.findById(2L)).thenReturn(Optional.of(supplier));
        when(shopDetailsRepository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(shop));
        when(smsService.sendTextMessage(eq("0771234567"), anyString())).thenReturn(true);

        var result = purchaseOrderService.notifySupplier(8L);

        assertTrue(result.sent());
        verify(smsService).sendTextMessage(eq("0771234567"), contains("PO-8"));
        verify(smsService).sendTextMessage(eq("0771234567"), contains("Test product"));
        verify(smsService).sendTextMessage(eq("0771234567"), contains("Test Shop"));
        verify(smsService).sendTextMessage(eq("0771234567"), contains("1 Test Road"));
    }

    @Test
    void supplierNotificationReportsMissingPhoneWithoutSendingSms() {
        PurchaseOrder purchaseOrder = purchaseOrder(8L, 2L);
        when(purchaseOrderRepository.findById(8L)).thenReturn(Optional.of(purchaseOrder));
        when(supplierRepository.findById(2L)).thenReturn(Optional.of(supplier(2L)));

        var result = purchaseOrderService.notifySupplier(8L);

        assertFalse(result.sent());
        verify(smsService, never()).sendTextMessage(anyString(), anyString());
    }

    private Supplier supplier(Long id) {
        Supplier supplier = new Supplier();
        supplier.setId(id);
        supplier.setCompany("Supplier");
        return supplier;
    }

    private PurchaseOrder purchaseOrder(Long id, Long supplierId) {
        PurchaseOrder purchaseOrder = new PurchaseOrder();
        purchaseOrder.setId(id);
        purchaseOrder.setSupplierId(supplierId);
        purchaseOrder.setSupplierName("Supplier");
        purchaseOrder.setProductName("Test product");
        purchaseOrder.setQuantity(5);
        purchaseOrder.setUnitCost(new BigDecimal("12.50"));
        purchaseOrder.setStatus(PurchaseOrderStatus.DRAFT);
        return purchaseOrder;
    }

    private Product product(Long id, int stock) {
        Product product = new Product();
        product.setId(id);
        product.setName("Test product");
        product.setStock(stock);
        return product;
    }
}
