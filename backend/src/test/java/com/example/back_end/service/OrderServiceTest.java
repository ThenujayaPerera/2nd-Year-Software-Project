package com.example.back_end.service;

import com.example.back_end.dto.OrderRequestDTO;
import com.example.back_end.entity.Order;
import com.example.back_end.entity.OrderItem;
import com.example.back_end.entity.Product;
import com.example.back_end.repository.OrderItemRepository;
import com.example.back_end.repository.OrderRepository;
import com.example.back_end.repository.OrderStatusHistoryRepository;
import com.example.back_end.repository.PaymentTransactionRepository;
import com.example.back_end.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.Mock;
import org.mockito.MockitoAnnotations;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class OrderServiceTest {
    @Mock
    private OrderRepository orderRepository;
    @Mock
    private OrderItemRepository orderItemRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private PaymentTransactionRepository paymentTransactionRepository;
    @Mock
    private OrderStatusHistoryRepository orderStatusHistoryRepository;
    @Mock
    private MailService mailService;
    @Mock
    private OrderStreamService orderStreamService;

    private OrderService orderService;

    @BeforeEach
    void setUp() {
        MockitoAnnotations.openMocks(this);
        orderService = new OrderService(
                orderRepository,
                orderItemRepository,
                productRepository,
                paymentTransactionRepository,
                orderStatusHistoryRepository,
                mailService,
                orderStreamService
        );
    }

    @Test
    void placingOrderReservesAvailableStock() {
        Product product = product(7L, 5);
        when(productRepository.findByIdForUpdate(7L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Order savedOrder = orderService.placeOrder(orderRequest(7L, 2));

        assertEquals(3, product.getStock());
        assertEquals("PENDING", savedOrder.getStatus());
        verify(productRepository).save(product);
    }

    @Test
    void placingOrderRejectsQuantityAboveAvailableStock() {
        Product product = product(7L, 1);
        when(productRepository.findByIdForUpdate(7L)).thenReturn(Optional.of(product));

        assertThrows(IllegalArgumentException.class, () -> orderService.placeOrder(orderRequest(7L, 2)));

        assertEquals(1, product.getStock());
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void cancellingOrderReleasesItsReservationOnlyOnce() {
        Order order = order(11L, "PROCESSING", 7L, 2);
        Product product = product(7L, 3);
        when(orderRepository.findByIdForUpdate(11L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(productRepository.findByIdForUpdate(7L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        orderService.updateOrderStatus(11L, "CANCELLED");
        orderService.updateOrderStatus(11L, "CANCELLED");

        assertEquals(5, product.getStock());
        verify(productRepository, times(1)).save(product);
    }

    @Test
    void deliveredOrderDoesNotReturnReservedStockToAvailableStock() {
        Order order = order(11L, "SHIPPED", 7L, 2);
        Product product = product(7L, 3);
        when(orderRepository.findByIdForUpdate(11L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));

        Order updatedOrder = orderService.updateOrderStatus(11L, "DELIVERED");

        assertEquals("DELIVERED", updatedOrder.getStatus());
        assertEquals(3, product.getStock());
        verify(productRepository, never()).findByIdForUpdate(7L);
    }

    @Test
    void reopeningCancelledOrderReservesStockAgain() {
        Order order = order(11L, "CANCELLED", 7L, 2);
        Product product = product(7L, 5);
        when(orderRepository.findByIdForUpdate(11L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(productRepository.findByIdForUpdate(7L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> invocation.getArgument(0));

        orderService.updateOrderStatus(11L, "PROCESSING");

        assertEquals(3, product.getStock());
        verify(productRepository).save(product);
    }

    private OrderRequestDTO orderRequest(Long productId, int quantity) {
        OrderRequestDTO request = new OrderRequestDTO();
        request.setUserEmail("customer@example.com");
        request.setCustomerName("Customer");
        request.setCustomerPhone("0000000000");
        request.setShippingAddress("Test address");
        request.setPaymentMethod("COD");
        request.setPaymentStatus("PENDING");
        request.setItems(List.of(new OrderRequestDTO.OrderItemDTO(
                productId, "Test product", null, null, 10.0, quantity, 10.0 * quantity
        )));
        return request;
    }

    private Order order(Long id, String status, Long productId, int quantity) {
        Order order = new Order();
        order.setId(id);
        order.setStatus(status);
        OrderItem item = new OrderItem();
        item.setOrder(order);
        item.setProductId(productId);
        item.setProductName("Test product");
        item.setQuantity(quantity);
        order.setItems(List.of(item));
        return order;
    }

    private Product product(Long id, int stock) {
        Product product = new Product();
        product.setId(id);
        product.setName("Test product");
        product.setStock(stock);
        return product;
    }
}
