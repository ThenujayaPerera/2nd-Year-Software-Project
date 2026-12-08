package com.example.back_end.service;

import com.example.back_end.dto.OrderRequestDTO;
import com.example.back_end.entity.Order;
import com.example.back_end.entity.OrderItem;
import com.example.back_end.entity.PaymentTransaction;
import com.example.back_end.entity.Product;
import com.example.back_end.entity.OrderStatusHistory;
import com.example.back_end.exception.ResourceNotFoundException;
import com.example.back_end.repository.OrderItemRepository;
import com.example.back_end.repository.OrderRepository;
import com.example.back_end.repository.OrderStatusHistoryRepository;
import com.example.back_end.repository.PaymentTransactionRepository;
import com.example.back_end.repository.ProductRepository;
import org.springframework.cache.annotation.CacheEvict;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final PaymentTransactionRepository paymentTransactionRepository;
    private final OrderStatusHistoryRepository orderStatusHistoryRepository;
    private final MailService mailService;
    private final OrderStreamService orderStreamService;

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public Order placeOrder(OrderRequestDTO request) {
        log.info("Processing order placement for user: {}", request.getUserEmail());

        Order order = new Order();
        String orderNum = "NV-" + System.currentTimeMillis() % 1000000;
        order.setOrderNumber(orderNum);
        order.setUserEmail(request.getUserEmail());
        order.setCustomerName(request.getCustomerName());
        order.setCustomerPhone(request.getCustomerPhone());
        order.setShippingAddress(request.getShippingAddress());
        order.setCity(request.getCity());
        order.setPostalCode(request.getPostalCode());
        order.setSubtotal(request.getSubtotal());
        order.setTax(request.getTax());
        order.setShippingCost(request.getShippingCost());
        order.setTotalAmount(request.getTotalAmount());
        // Initial state is PENDING until admin reviews & confirms it as PLACED
        order.setStatus("PENDING");
        order.setPaymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "COD");
        order.setPaymentStatus(request.getPaymentStatus() != null ? request.getPaymentStatus() : "PENDING");

        List<OrderItem> items = new ArrayList<>();
        if (request.getItems() != null) {
            for (OrderRequestDTO.OrderItemDTO dto : request.getItems()) {
                OrderItem item = new OrderItem();
                item.setOrder(order);
                item.setProductId(dto.getProductId());
                item.setProductName(dto.getProductName());
                item.setProductImage(dto.getProductImage());
                item.setWarrantyPeriod(dto.getWarrantyPeriod());
                item.setPrice(dto.getPrice());
                item.setQuantity(dto.getQuantity());
                item.setSubtotal(dto.getSubtotal());
                items.add(item);

                if (dto.getProductId() == null || dto.getQuantity() == null || dto.getQuantity() <= 0) {
                    throw new IllegalArgumentException("Order items require a product and a positive quantity.");
                }
                Product product = productRepository.findByIdForUpdate(dto.getProductId())
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Product not found with ID: " + dto.getProductId()));
                adjustProductStock(product, dto.getQuantity(), true);
                productRepository.save(product);
                log.info("Reserved {} units of product {}. Available stock: {}",
                        dto.getQuantity(), product.getName(), product.getStock());
            }
        }
        order.setItems(items);

        // Record initial status history event
        OrderStatusHistory initialHistory = new OrderStatusHistory(
                order,
                orderNum,
                "PENDING",
                "Order received from customer via NVSHOP.LK storefront. Awaiting store confirmation.",
                "CUSTOMER"
        );
        order.getStatusHistory().add(initialHistory);

        Order savedOrder = orderRepository.save(order);

        // FR3.3: Record payment transaction
        PaymentTransaction txn = new PaymentTransaction();
        txn.setTransactionReference(request.getTransactionReference() != null ? request.getTransactionReference() : "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase());
        txn.setOrderNumber(savedOrder.getOrderNumber());
        txn.setUserEmail(savedOrder.getUserEmail());
        txn.setAmount(savedOrder.getTotalAmount());
        txn.setCurrency("LKR");
        txn.setPaymentGateway(savedOrder.getPaymentMethod());
        txn.setStatus("SUCCESS".equalsIgnoreCase(savedOrder.getPaymentStatus()) ? "SUCCESS" : "PENDING");
        paymentTransactionRepository.save(txn);

        // FR1.7: Send instant Order Confirmation Email to customer
        try {
            mailService.sendOrderConfirmationEmail(savedOrder);
        } catch (Exception e) {
            log.warn("Failed to dispatch confirmation email: {}", e.getMessage());
        }

        // Live broadcast order placement to real-time streams
        try {
            orderStreamService.broadcastOrderUpdate(savedOrder);
        } catch (Exception e) {
            log.warn("Failed to broadcast order update: {}", e.getMessage());
        }

        return savedOrder;
    }

    public List<Order> getUserOrders(String userEmail) {
        return orderRepository.findByUserEmailOrderByCreatedAtDesc(userEmail);
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc();
    }

    public List<OrderStatusHistory> getOrderHistory(Long orderId) {
        return orderStatusHistoryRepository.findByOrderIdOrderByCreatedAtAsc(orderId);
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public Order updateOrderStatus(Long id, String status) {
        return updateOrderStatus(id, status, null, "ADMIN");
    }

    @Transactional
    @CacheEvict(value = "products", allEntries = true)
    public Order updateOrderStatus(Long id, String status, String notes, String updatedBy) {
        Order order = orderRepository.findByIdForUpdate(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        String upperStatus = status != null ? status.toUpperCase() : "PENDING";
        String previousStatus = order.getStatus() == null ? "PENDING" : order.getStatus().toUpperCase();
        boolean wasReserved = isReservationActive(previousStatus);
        boolean willBeReserved = isReservationActive(upperStatus);

        if (wasReserved && "CANCELLED".equals(upperStatus)) {
            adjustOrderStock(order, false);
        } else if ((!wasReserved && willBeReserved)
                || ("CANCELLED".equals(previousStatus) && "DELIVERED".equals(upperStatus))) {
            adjustOrderStock(order, true);
        }

        order.setStatus(upperStatus);

        String defaultNotes = switch (upperStatus) {
            case "PLACED" -> "Order confirmed and placed by NVSHOP Operations Admin.";
            case "PROCESSING" -> "Order is packed, inspected, and ready for courier pickup.";
            case "SHIPPED" -> "Dispatched with courier service for island-wide delivery.";
            case "DELIVERED" -> "Order successfully delivered to customer destination.";
            case "CANCELLED" -> "Order was cancelled.";
            default -> "Order status transitioned to " + upperStatus;
        };
        String finalNotes = (notes != null && !notes.isBlank()) ? notes : defaultNotes;
        String finalUpdatedBy = (updatedBy != null && !updatedBy.isBlank()) ? updatedBy : "ADMIN";

        OrderStatusHistory history = new OrderStatusHistory(
                order,
                order.getOrderNumber(),
                upperStatus,
                finalNotes,
                finalUpdatedBy
        );
        order.getStatusHistory().add(history);
        Order updated = orderRepository.save(order);

        // Dispatch status update notification email to customer
        try {
            mailService.sendOrderStatusUpdateEmail(updated);
        } catch (Exception e) {
            log.warn("Failed to dispatch order status update email: {}", e.getMessage());
        }

        // Live broadcast order status change to real-time customer tracking
        try {
            orderStreamService.broadcastOrderUpdate(updated);
        } catch (Exception e) {
            log.warn("Failed to broadcast order status update: {}", e.getMessage());
        }

        return updated;
    }

    private boolean isReservationActive(String status) {
        return !"CANCELLED".equals(status) && !"DELIVERED".equals(status);
    }

    private void adjustOrderStock(Order order, boolean reserve) {
        for (OrderItem item : order.getItems()) {
            if (item.getProductId() == null || item.getQuantity() == null || item.getQuantity() <= 0) {
                throw new IllegalArgumentException("Order contains an invalid product quantity.");
            }
            Product product = productRepository.findByIdForUpdate(item.getProductId())
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Product not found with ID: " + item.getProductId()));
            adjustProductStock(product, item.getQuantity(), reserve);
            productRepository.save(product);
        }
    }

    private void adjustProductStock(Product product, int quantity, boolean reserve) {
        int availableStock = product.getStock() == null ? 0 : product.getStock();
        if (reserve) {
            if (availableStock < quantity) {
                throw new IllegalArgumentException(
                        "Not enough available stock for " + product.getName() + ". Available: "
                                + availableStock + ", requested: " + quantity + ".");
            }
            product.setStock(availableStock - quantity);
        } else {
            product.setStock(Math.addExact(availableStock, quantity));
        }
    }
}
