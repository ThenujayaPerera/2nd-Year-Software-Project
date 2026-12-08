package com.example.back_end.dto;

import com.example.back_end.entity.PurchaseOrder;
import com.example.back_end.entity.PurchaseOrderStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record PurchaseOrderResponse(
        Long id,
        Long supplierId,
        String supplierName,
        Long productId,
        String productName,
        Integer quantity,
        BigDecimal unitCost,
        BigDecimal totalCost,
        PurchaseOrderStatus status,
        LocalDateTime createdAt,
        LocalDateTime receivedAt) {

    public static PurchaseOrderResponse from(PurchaseOrder purchaseOrder) {
        BigDecimal totalCost = purchaseOrder.getUnitCost()
                .multiply(BigDecimal.valueOf(purchaseOrder.getQuantity()));
        return new PurchaseOrderResponse(
                purchaseOrder.getId(),
                purchaseOrder.getSupplierId(),
                purchaseOrder.getSupplierName(),
                purchaseOrder.getProductId(),
                purchaseOrder.getProductName(),
                purchaseOrder.getQuantity(),
                purchaseOrder.getUnitCost(),
                totalCost,
                purchaseOrder.getStatus(),
                purchaseOrder.getCreatedAt(),
                purchaseOrder.getReceivedAt());
    }
}
