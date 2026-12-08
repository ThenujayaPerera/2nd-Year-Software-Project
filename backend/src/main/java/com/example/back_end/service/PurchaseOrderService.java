package com.example.back_end.service;

import com.example.back_end.dto.PurchaseOrderCreateRequest;
import com.example.back_end.dto.PurchaseOrderResponse;
import com.example.back_end.dto.PurchaseOrderNotificationResponse;
import com.example.back_end.entity.Product;
import com.example.back_end.entity.PurchaseOrder;
import com.example.back_end.entity.PurchaseOrderStatus;
import com.example.back_end.entity.ShopDetails;
import com.example.back_end.entity.Supplier;
import com.example.back_end.exception.ResourceNotFoundException;
import com.example.back_end.repository.ProductRepository;
import com.example.back_end.repository.PurchaseOrderRepository;
import com.example.back_end.repository.ShopDetailsRepository;
import com.example.back_end.repository.SupplierRepository;
import org.springframework.stereotype.Service;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Service
public class PurchaseOrderService {
    private final PurchaseOrderRepository purchaseOrderRepository;
    private final SupplierRepository supplierRepository;
    private final ProductRepository productRepository;
    private final ShopDetailsRepository shopDetailsRepository;
    private final SmsService smsService;

    public PurchaseOrderService(
            PurchaseOrderRepository purchaseOrderRepository,
            SupplierRepository supplierRepository,
            ProductRepository productRepository,
            ShopDetailsRepository shopDetailsRepository,
            SmsService smsService) {
        this.purchaseOrderRepository = purchaseOrderRepository;
        this.supplierRepository = supplierRepository;
        this.productRepository = productRepository;
        this.shopDetailsRepository = shopDetailsRepository;
        this.smsService = smsService;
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

    public PurchaseOrderNotificationResponse notifySupplier(Long purchaseOrderId) {
        PurchaseOrder purchaseOrder = purchaseOrderRepository.findById(purchaseOrderId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Purchase order not found with ID: " + purchaseOrderId));
        Supplier supplier = supplierRepository.findById(purchaseOrder.getSupplierId()).orElse(null);
        if (supplier == null) {
            return new PurchaseOrderNotificationResponse(
                    false, "The supplier record could not be found. No SMS was sent.");
        }
        if (!StringUtils.hasText(supplier.getPhone())) {
            return new PurchaseOrderNotificationResponse(
                    false, "No supplier phone number is saved. Add one before sending the SMS.");
        }

        ShopDetails shop = shopDetailsRepository.findFirstByOrderByIdAsc()
                .orElseGet(this::defaultShopDetails);
        String shopName = valueOrDefault(shop.getShopName(), "NVSHOP.LK");
        String shopContact = firstNonBlank(shop.getHotline(), shop.getWhatsapp(), shop.getPhoneSecondary());
        String shopAddress = Stream.of(shop.getAddress(), shop.getCity(), shop.getPostalCode())
                .filter(StringUtils::hasText)
                .collect(Collectors.joining(", "));
        if (!StringUtils.hasText(shopContact)) {
            shopContact = "Not provided";
        }
        if (!StringUtils.hasText(shopAddress)) {
            shopAddress = "Not provided";
        }

        String supplierCompany = valueOrDefault(supplier.getCompany(), purchaseOrder.getSupplierName());
        String supplierContact = StringUtils.hasText(supplier.getName())
                ? supplierCompany + " (" + supplier.getName() + ")"
                : supplierCompany;
        BigDecimal totalCost = purchaseOrder.getUnitCost()
                .multiply(BigDecimal.valueOf(purchaseOrder.getQuantity()));
        String message = String.format(
                "Purchase order PO-%d from %s%nSupplier: %s%nProduct: %s%nQuantity: %d"
                        + "%nUnit cost: LKR %s%nTotal: LKR %s%nStatus: DRAFT"
                        + "%nPlease confirm availability and expected delivery date."
                        + "%nShop contact: %s%nShop address: %s",
                purchaseOrder.getId(),
                shopName,
                supplierContact,
                purchaseOrder.getProductName(),
                purchaseOrder.getQuantity(),
                purchaseOrder.getUnitCost().toPlainString(),
                totalCost.toPlainString(),
                shopContact,
                shopAddress);

        boolean sent = smsService.sendTextMessage(supplier.getPhone(), message);
        return sent
                ? new PurchaseOrderNotificationResponse(
                        true, "Notify.lk accepted the SMS request. Delivery depends on the supplier's mobile network.")
                : new PurchaseOrderNotificationResponse(
                        false, "SMS was not sent. Check Notify.lk credentials and the supplier phone number.");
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

    private ShopDetails defaultShopDetails() {
        ShopDetails details = new ShopDetails();
        details.setShopName("NVSHOP.LK");
        details.setHotline("+94 77 123 4567");
        details.setAddress("185/1/2B New Road, Ambalangoda, Sri Lanka");
        return details;
    }

    private String firstNonBlank(String... values) {
        for (String value : values) {
            if (StringUtils.hasText(value)) {
                return value;
            }
        }
        return null;
    }

    private String valueOrDefault(String value, String fallback) {
        return StringUtils.hasText(value) ? value : fallback;
    }
}
