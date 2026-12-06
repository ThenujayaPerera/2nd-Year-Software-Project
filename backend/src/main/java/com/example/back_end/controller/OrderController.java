package com.example.back_end.controller;

import com.example.back_end.dto.OrderRequestDTO;
import com.example.back_end.entity.Order;
import com.example.back_end.service.OrderService;
import com.example.back_end.security.AuthenticatedPrincipal;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import org.springframework.http.MediaType;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
@Slf4j
public class OrderController {

    private final OrderService orderService;
    private final com.example.back_end.service.OrderStreamService orderStreamService;

    @PostMapping
    public ResponseEntity<Order> placeOrder(
            @RequestBody OrderRequestDTO request,
            @AuthenticationPrincipal AuthenticatedPrincipal principal) {
        request.setUserEmail(principal.email());
        log.info("Received order request for: {}", principal.email());
        Order createdOrder = orderService.placeOrder(request);
        return ResponseEntity.ok(createdOrder);
    }

    @GetMapping("/my-orders")
    public ResponseEntity<List<Order>> getMyOrders(
            @RequestParam(required = false) String email,
            @AuthenticationPrincipal AuthenticatedPrincipal principal) {
        String customerEmail = principal.adminAccount() && email != null ? email : principal.email();
        return ResponseEntity.ok(orderService.getUserOrders(customerEmail));
    }

    @GetMapping(value = "/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter streamOrders(
            @RequestParam(required = false) String email,
            @AuthenticationPrincipal AuthenticatedPrincipal principal) {
        String streamEmail = principal.adminAccount() ? email : principal.email();
        log.info("SSE real-time stream subscription for email: {}", streamEmail);
        return orderStreamService.subscribe(streamEmail);
    }
}
