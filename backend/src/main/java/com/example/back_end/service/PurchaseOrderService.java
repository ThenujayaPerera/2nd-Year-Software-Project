package com.example.back_end.service;

import com.example.back_end.dto.PurchaseOrderCreateRequest;
import com.example.back_end.dto.PurchaseOrderResponse;
import com.example.back_end.entity.Product;
import com.example.back_end.entity.PurchaseOrder;
import com.example.back_end.entity.PurchaseOrderStatus;
import com.example.back_end.entity.Supplier;
import com.example.back_end.exception.ResourceNotFoundException;
import com.example.back_end.repository.ProductRepository;
import com.example.back_end.repository.PurchaseOrderRepository;
import com.example.back_end.repository.SupplierRepository;
import org.springframework.stereotype.Service;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PurchaseOrderService {
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;

    public PurchaseOrderService(
            PurchaseOrderRepository purchaseOrderRepository,
            SupplierRepository supplierRepository,
            ProductRepository productRepository) {
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public List<PurchaseOrderResponse> getAllPurchaseOrders() {
        return purchaseOrderRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(PurchaseOrderResponse::from)
                .toList();
    }

    @Transactional
    public PurchaseOrderResponse createPurchaseOrder(PurchaseOrderCreateRequest request) {
        Supplier supplier = supplierRepository.findById(request.supplierId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Supplier not found with ID: " + request.supplierId()));
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product not found with ID: " + request.productId()));

        PurchaseOrder purchaseOrder = new PurchaseOrder();
        purchaseOrder.setSupplierId(supplier.getId());
        purchaseOrder.setSupplierName(supplier.getCompany());
        purchaseOrder.setProductId(product.getId());
        purchaseOrder.setProductName(product.getName());
        purchaseOrder.setQuantity(request.quantity());
        purchaseOrder.setUnitCost(request.unitCost());
        purchaseOrder.setStatus(PurchaseOrderStatus.DRAFT);
        purchaseOrder.setCreatedAt(LocalDateTime.now());

        return PurchaseOrderResponse.from(purchaseOrderRepository.save(purchaseOrder));
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public PurchaseOrderResponse receivePurchaseOrder(Long id) {
        PurchaseOrder purchaseOrder = purchaseOrderRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Purchase order not found with ID: " + id));
        if (purchaseOrder.getStatus() == PurchaseOrderStatus.RECEIVED) {
            return PurchaseOrderResponse.from(purchaseOrder);
        }

        Product product = productRepository.findByIdForUpdate(purchaseOrder.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Product not found with ID: " + purchaseOrder.getProductId()));
        int currentStock = product.getStock() == null ? 0 : product.getStock();
        product.setStock(Math.addExact(currentStock, purchaseOrder.getQuantity()));
        productRepository.save(product);

        purchaseOrder.setStatus(PurchaseOrderStatus.RECEIVED);
        purchaseOrder.setReceivedAt(LocalDateTime.now());
        return PurchaseOrderResponse.from(purchaseOrderRepository.save(purchaseOrder));
    }
}
