package com.example.back_end.service;

import com.example.back_end.entity.Order;
import com.example.back_end.entity.OrderItem;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
@Slf4j
public class MailService {
    private static final String EMAILJS_API_URL = "https://api.emailjs.com/api/v1.0/email/send";

    @Autowired
    private JavaMailSender mailSender;

    @Value("${emailjs.service.id:}")
    private String emailJsServiceId;

    @Value("${emailjs.template.id:}")
    private String emailJsTemplateId;

    @Value("${emailjs.public.key:}")
    private String emailJsPublicKey;

    @Value("${emailjs.private.key:}")
    private String emailJsPrivateKey;

    @Value("${resend.api.key:}")
    private String resendApiKey;

    @Value("${resend.from.email:noreply@nvs-shop.com}")
    private String fromEmail;

    @Value("${spring.mail.username:}")
    private String smtpUsername;

    private final RestTemplate restTemplate = new RestTemplate();

    public void sendOtpEmail(String toEmail, String otp) {
        log.info("Preparing OTP email for: {}", toEmail);
        String html = buildHtmlBody(otp);
        String subject = "NVSHOP.LK - Email Verification Code: " + otp;

        try {
            if (hasEmailJsConfiguration() && sendWithEmailJs(toEmail, subject, buildTextBody(otp))) {
                return;
            }
            if (StringUtils.hasText(resendApiKey)) {
                if (sendWithResend(toEmail, subject, html)) {
                    return;
                }
            }

            sendWithSmtp(toEmail, subject, html, buildTextBody(otp));
        } catch (Exception ex) {
            log.warn("Failed to send OTP email to {}: {}. Logged OTP for dev.", toEmail, ex.getMessage());
            log.info("DEV REGISTRATION OTP FOR {}: {}", toEmail, otp);
        }
    }

    public void sendForgotPasswordOtpEmail(String toEmail, String otp) {
        log.info("Preparing Password Reset OTP email for: {}. CODE: {}", toEmail, otp);
        String html = buildForgotPasswordHtmlBody(otp);
        String subject = "NVSHOP.LK - Password Reset Code: " + otp;

        try {
            if (hasEmailJsConfiguration()
                    && sendWithEmailJs(toEmail, subject, buildForgotPasswordTextBody(otp))) {
                return;
            }
            if (StringUtils.hasText(resendApiKey)) {
                if (sendWithResend(toEmail, subject, html)) {
                    return;
                }
            }

            sendWithSmtp(toEmail, subject, html, buildForgotPasswordTextBody(otp));
        } catch (Exception ex) {
            log.warn("Failed to send Password Reset OTP to {}: {}. Logged OTP for dev.", toEmail, ex.getMessage());
            log.info("DEV PASSWORD RESET OTP FOR {}: {}", toEmail, otp);
        }
    }

    public void sendOrderConfirmationEmail(Order order) {
        try {
            String subject = "Order Confirmed #" + order.getOrderNumber() + " - NVSHOP.LK";
            StringBuilder itemsHtml = new StringBuilder();
            StringBuilder itemsText = new StringBuilder();

            if (order.getItems() != null) {
                for (OrderItem item : order.getItems()) {
                    itemsHtml.append(String.format(
                            "<tr><td style='padding:12px;border-bottom:1px solid #e2e8f0;font-size:14px;color:#1e293b;'>%s (x%d)</td>" +
                            "<td style='padding:12px;border-bottom:1px solid #e2e8f0;text-align:right;font-weight:bold;font-size:14px;color:#0f172a;'>LKR %,.2f</td></tr>",
                            item.getProductName(), item.getQuantity(), item.getSubtotal()
                    ));
                    itemsText.append(String.format("• %s x%d - LKR %,.2f\n", item.getProductName(), item.getQuantity(), item.getSubtotal()));
                }
            }

            String html = String.format(
                    "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;'>" +
                    "<div style='background: #1e3a8a; color: white; padding: 28px; text-align: center;'>" +
                    "<h1 style='margin: 0; font-size: 24px; font-weight: 900; letter-spacing: 1px;'>NVSHOP.LK</h1>" +
                    "<p style='margin: 6px 0 0 0; font-size: 14px; color: #93c5fd;'>Order Confirmed & Islandwide Delivery Scheduled</p>" +
                    "</div>" +
                    "<div style='padding: 24px;'>" +
                    "<h3 style='color: #0f172a; margin-top: 0;'>Order Reference: %s</h3>" +
                    "<p style='font-size: 14px; color: #475569;'><strong>Customer:</strong> %s (%s)</p>" +
                    "<p style='font-size: 14px; color: #475569;'><strong>Delivery Address:</strong> %s, %s</p>" +
                    "<p style='font-size: 14px; color: #475569;'><strong>Payment:</strong> %s (%s)</p>" +
                    "<table style='width: 100%%; border-collapse: collapse; margin: 20px 0;'>" +
                    "<thead><tr style='background: #f8fafc;'><th style='padding: 10px; text-align: left; font-size: 12px; color: #64748b; text-transform: uppercase;'>Product</th><th style='padding: 10px; text-align: right; font-size: 12px; color: #64748b; text-transform: uppercase;'>Total</th></tr></thead>" +
                    "<tbody>%s</tbody>" +
                    "</table>" +
                    "<div style='text-align: right; font-size: 20px; font-weight: 900; color: #1e3a8a; padding: 12px 0; border-top: 2px solid #e2e8f0;'>" +
                    "Grand Total: LKR %,.2f" +
                    "</div>" +
                    "</div>" +
                    "<div style='background: #f8fafc; padding: 16px 24px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0;'>" +
                    "Showroom: 185/1/2B New Road, Ambalangoda • Hotline: +94 76 989 0079 (Open 7 Days)" +
                    "</div>" +
                    "</div>",
                    order.getOrderNumber(), order.getCustomerName(), order.getCustomerPhone(),
                    order.getShippingAddress(), order.getCity() != null ? order.getCity() : "",
                    order.getPaymentMethod(), order.getPaymentStatus(),
                    itemsHtml.toString(), order.getTotalAmount()
            );

            String textBody = String.format(
                    "Thank you for shopping with NVSHOP.LK!\n\n" +
                    "Order Number: %s\n" +
                    "Customer: %s (%s)\n" +
                    "Address: %s\n" +
                    "Payment: %s\n\n" +
                    "Items:\n%s\n" +
                    "Total: LKR %,.2f\n\n" +
                    "Your order is being processed for express island-wide delivery.\n" +
                    "NVSHOP.LK Support: +94 76 989 0079",
                    order.getOrderNumber(), order.getCustomerName(), order.getCustomerPhone(),
                    order.getShippingAddress(), order.getPaymentMethod(),
                    itemsText.toString(), order.getTotalAmount()
            );

            if (hasEmailJsConfiguration() && sendWithEmailJs(order.getUserEmail(), subject, textBody)) {
                return;
            }
            if (StringUtils.hasText(resendApiKey)) {
                if (sendWithResend(order.getUserEmail(), subject, html)) {
                    return;
                }
            }

            sendWithSmtp(order.getUserEmail(), subject, html, textBody);
        } catch (Exception ex) {
            log.warn("Failed to send order confirmation email to {}: {}", order.getUserEmail(), ex.getMessage());
        }
    }

    public void sendOrderStatusUpdateEmail(Order order) {
        try {
            String subject = "Order Status Update #" + order.getOrderNumber() + " - " + order.getStatus() + " | NVSHOP.LK";
            String statusColor = "SHIPPED".equalsIgnoreCase(order.getStatus()) ? "#9333ea" : 
                                 "DELIVERED".equalsIgnoreCase(order.getStatus()) ? "#16a34a" : "#2563eb";

            String html = String.format(
                    "<div style='font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;'>" +
                    "<div style='background: #1e3a8a; color: white; padding: 28px; text-align: center;'>" +
                    "<h1 style='margin: 0; font-size: 24px; font-weight: 900; letter-spacing: 1px;'>NVSHOP.LK</h1>" +
                    "<p style='margin: 6px 0 0 0; font-size: 14px; color: #93c5fd;'>Order Fulfillment Notification</p>" +
                    "</div>" +
                    "<div style='padding: 24px; text-align: center;'>" +
                    "<h2 style='color: #0f172a; margin-top: 0;'>Order Reference: %s</h2>" +
                    "<p style='font-size: 15px; color: #475569;'>Dear <strong>%s</strong>, your order status has been updated to:</p>" +
                    "<div style='display: inline-block; padding: 12px 28px; background: %s; color: white; border-radius: 30px; font-weight: 900; font-size: 16px; letter-spacing: 1px; margin: 12px 0;'>" +
                    "%s" +
                    "</div>" +
                    "<p style='font-size: 14px; color: #64748b; margin-top: 16px;'>Delivery Address: %s, %s</p>" +
                    "<p style='font-size: 14px; color: #64748b;'>Total Amount: <strong>LKR %,.2f</strong></p>" +
                    "</div>" +
                    "<div style='background: #f8fafc; padding: 16px 24px; font-size: 12px; color: #64748b; text-align: center; border-top: 1px solid #e2e8f0;'>" +
                    "Showroom: 185/1/2B New Road, Ambalangoda • Hotline: +94 76 989 0079 (Open 7 Days)" +
                    "</div>" +
                    "</div>",
                    order.getOrderNumber(), order.getCustomerName(), statusColor,
                    order.getStatus(), order.getShippingAddress(), order.getCity() != null ? order.getCity() : "",
                    order.getTotalAmount()
            );

            String textBody = String.format(
                    "Hello %s,\n\nYour NVSHOP.LK order #%s status has been updated to: %s.\n\n" +
                    "Delivery Address: %s\nTotal Amount: LKR %,.2f\n\nThank you for shopping with NVSHOP.LK!\nHotline: +94 76 989 0079",
                    order.getCustomerName(), order.getOrderNumber(), order.getStatus(),
                    order.getShippingAddress(), order.getTotalAmount()
            );

            if (hasEmailJsConfiguration() && sendWithEmailJs(order.getUserEmail(), subject, textBody)) {
                return;
            }
            if (StringUtils.hasText(resendApiKey)) {
                if (sendWithResend(order.getUserEmail(), subject, html)) {
                    return;
                }
            }

            sendWithSmtp(order.getUserEmail(), subject, html, textBody);
        } catch (Exception ex) {
            log.warn("Failed to send order status update email to {}: {}", order.getUserEmail(), ex.getMessage());
        }
    }

    private boolean hasEmailJsConfiguration() {
        boolean anyConfigured = StringUtils.hasText(emailJsServiceId)
                || StringUtils.hasText(emailJsTemplateId)
                || StringUtils.hasText(emailJsPublicKey)
                || StringUtils.hasText(emailJsPrivateKey);
        boolean fullyConfigured = StringUtils.hasText(emailJsServiceId)
                && StringUtils.hasText(emailJsTemplateId)
                && StringUtils.hasText(emailJsPublicKey)
                && StringUtils.hasText(emailJsPrivateKey);
        if (anyConfigured && !fullyConfigured) {
            log.warn("EmailJS configuration is incomplete; using the configured fallback email provider.");
        }
        return fullyConfigured;
    }

    private boolean sendWithEmailJs(String toEmail, String subject, String message) {
        Map<String, Object> templateParams = Map.of(
                "to_email", toEmail,
                "subject", subject,
                "message", message
        );
        Map<String, Object> payload = Map.of(
                "service_id", emailJsServiceId,
                "template_id", emailJsTemplateId,
                "user_id", emailJsPublicKey,
                "accessToken", emailJsPrivateKey,
                "template_params", templateParams
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);
        try {
            var response = restTemplate.postForEntity(EMAILJS_API_URL, request, String.class);
            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("Email sent via EmailJS.");
                return true;
            }
            log.warn("EmailJS rejected an email with status {}", response.getStatusCode());
        } catch (RestClientException | IllegalArgumentException ex) {
            log.warn("EmailJS email request failed: {}", ex.getClass().getSimpleName());
        }
        return false;
    }

    private boolean sendWithResend(String toEmail, String subject, String html) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(resendApiKey);
            headers.setContentType(MediaType.APPLICATION_JSON);

            Map<String, Object> payload = Map.of(
                    "from", fromEmail,
                    "to", List.of(toEmail),
                    "subject", subject,
                    "html", html
            );

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);
            var response = restTemplate.postForEntity("https://api.resend.com/emails", request, Map.class);

            if (response.getStatusCode().is2xxSuccessful()) {
                log.info("Email [{}] sent to {} via Resend", subject, toEmail);
                return true;
            }

            log.warn("Resend rejected email for {} with status {}", toEmail, response.getStatusCode());
            return false;
        } catch (Exception ex) {
            log.warn("Resend delivery failed for {}: {}", toEmail, ex.getMessage());
            return false;
        }
    }

    private void sendWithSmtp(String toEmail, String subject, String htmlBody, String fallbackText) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setTo(toEmail);
            helper.setSubject(subject);
            helper.setFrom(StringUtils.hasText(smtpUsername) ? smtpUsername : "noreply@nvshop.lk");
            helper.setText(fallbackText, htmlBody);
            mailSender.send(message);
            log.info("HTML Email [{}] sent to {} via Gmail SMTP", subject, toEmail);
        } catch (Exception e) {
            log.warn("SMTP HTML delivery failed: {}. Falling back to simple text.", e.getMessage());
        }
    }

    private String buildTextBody(String otp) {
        return String.format(
                "Welcome to NVSHOP.LK!\n\n" +
                "Your Email Verification Code is: %s\n\n" +
                "Enter this 6-digit code on the registration page to activate your NVSHOP account.\n\n" +
                "Showroom: 185/1/2B New Road, Ambalangoda • Hotline: +94 76 989 0079\n" +
                "If you did not request this, please ignore this email.",
                otp
        );
    }

    private String buildHtmlBody(String otp) {
        return String.format(
                "<div style='font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);'>" +
                "<div style='background: #1e3a8a; color: white; padding: 28px 24px; text-align: center;'>" +
                "<h1 style='margin: 0; font-size: 24px; font-weight: 900; letter-spacing: 1px;'>NVSHOP.LK</h1>" +
                "<p style='margin: 6px 0 0 0; font-size: 13px; color: #93c5fd;'>Sri Lanka's Premier Mobile Accessories Hub</p>" +
                "</div>" +
                "<div style='padding: 32px 24px; text-align: center;'>" +
                "<h2 style='color: #0f172a; margin-top: 0; font-size: 20px; font-weight: 800;'>Verify Your Email Address</h2>" +
                "<p style='color: #475569; font-size: 14px; line-height: 1.6; margin-bottom: 24px;'>" +
                "Thank you for registering with NVSHOP.LK. Please enter the 6-digit verification code below to complete your account setup and unlock member discounts:" +
                "</p>" +
                "<div style='display: inline-block; padding: 16px 36px; background: #eff6ff; border: 2px dashed #2563eb; border-radius: 12px; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #1e3a8a; font-family: monospace;'>" +
                "%s" +
                "</div>" +
                "<p style='color: #94a3b8; font-size: 12px; margin-top: 24px;'>" +
                "This code is valid for 10 minutes. Please do not share this code with anyone." +
                "</p>" +
                "</div>" +
                "<div style='background: #f8fafc; padding: 16px 24px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;'>" +
                "Showroom: 185/1/2B New Road, Ambalangoda • Hotline: +94 76 989 0079<br>© NVSHOP.LK All rights reserved." +
                "</div>" +
                "</div>",
                otp
        );
    }

    private String buildForgotPasswordTextBody(String otp) {
        return String.format(
                "NVSHOP.LK Password Reset Request\n\n" +
                "Your 6-digit Password Reset Code is: %s\n\n" +
                "Enter this code on the password reset screen to set a new password and access your account.\n" +
                "This code is valid for 10 minutes.\n\n" +
                "If you did not request a password reset, please contact our support team immediately.\n\n" +
                "Showroom: 185/1/2B New Road, Ambalangoda • Hotline: +94 76 989 0079",
                otp
        );
    }

    private String buildForgotPasswordHtmlBody(String otp) {
        return String.format(
                "<div style='font-family: Arial, sans-serif; max-width: 540px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1);'>" +
                "<div style='background: #0f172a; color: white; padding: 28px 24px; text-align: center;'>" +
                "<h1 style='margin: 0; font-size: 24px; font-weight: 900; letter-spacing: 1px;'>NVSHOP.LK</h1>" +
                "<p style='margin: 6px 0 0 0; font-size: 13px; color: #94a3b8;'>Security & Account Access</p>" +
                "</div>" +
                "<div style='padding: 32px 24px; text-align: center;'>" +
                "<h2 style='color: #0f172a; margin-top: 0; font-size: 20px; font-weight: 800;'>Reset Your Password</h2>" +
                "<p style='color: #475569; font-size: 14px; line-height: 1.6; margin-bottom: 24px;'>" +
                "We received a request to reset your NVSHOP.LK account password. Enter the 6-digit verification code below to set your new password:" +
                "</p>" +
                "<div style='display: inline-block; padding: 16px 36px; background: #f1f5f9; border: 2px dashed #0284c7; border-radius: 12px; font-size: 32px; font-weight: 900; letter-spacing: 8px; color: #0f172a; font-family: monospace;'>" +
                "%s" +
                "</div>" +
                "<p style='color: #94a3b8; font-size: 12px; margin-top: 24px;'>" +
                "This code is valid for 10 minutes. If you did not request this, please ignore this email or contact support." +
                "</p>" +
                "</div>" +
                "<div style='background: #f8fafc; padding: 16px 24px; text-align: center; border-top: 1px solid #e2e8f0; font-size: 12px; color: #64748b;'>" +
                "Showroom: 185/1/2B New Road, Ambalangoda • Hotline: +94 76 989 0079<br>© NVSHOP.LK All rights reserved." +
                "</div>" +
                "</div>",
                otp
        );
    }
}
