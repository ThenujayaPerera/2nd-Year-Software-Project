package com.example.back_end.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.util.MultiValueMap;
import org.springframework.util.StringUtils;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.time.Duration;

@Service
@Slf4j
public class SmsService {

    @Value("${sms.user.id:}")
    private String userId;

    @Value("${sms.api.key:}")
    private String smsApiKey;

    @Value("${sms.sender.id:NotifyDEMO}")
    private String senderId;

    @Value("${sms.provider.url:https://app.notify.lk/api/v1/send}")
    private String smsProviderUrl;

    private final RestTemplate restTemplate = createRestTemplate();

    public boolean sendOtpSms(String phoneNumber, String otp) {
        String formattedPhone = formatSriLankanPhoneNumber(phoneNumber);
        if (!formattedPhone.matches("94\\d{9}")
                || !StringUtils.hasText(userId)
                || !StringUtils.hasText(smsApiKey)
                || "YOUR_NOTIFY_LK_API_KEY".equalsIgnoreCase(smsApiKey)) {
            log.warn("OTP SMS not sent because the mobile number or Notify.lk configuration is invalid.");
            return false;
        }

        String messageBody = String.format(
                "Your NVSHOP.LK verification code is: %s. Valid for 10 minutes. Do not share this code.",
                otp);
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> map = new LinkedMultiValueMap<>();
        map.add("user_id", userId);
        map.add("api_key", smsApiKey);
        map.add("sender_id", senderId);
        map.add("to", formattedPhone);
        map.add("message", messageBody);

        HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(map, headers);
        try {
            ResponseEntity<String> response = restTemplate.postForEntity(smsProviderUrl, request, String.class);
            boolean accepted = response.getStatusCode().is2xxSuccessful();
            if (accepted) {
                log.info("Notify.lk accepted the OTP SMS request.");
            } else {
                log.warn("Notify.lk rejected the OTP SMS request with HTTP {}.", response.getStatusCode());
            }
            return accepted;
        } catch (RestClientException | IllegalArgumentException ex) {
            log.warn("Notify.lk OTP SMS request failed: {}", ex.getClass().getSimpleName());
            return false;
        }
    }

    public boolean sendTextMessage(String phoneNumber, String messageBody) {
        String formattedPhone = formatSriLankanPhoneNumber(phoneNumber);
        if (!formattedPhone.matches("\\d{9,15}") || !StringUtils.hasText(messageBody)) {
            log.warn("SMS not sent because the phone number or message is invalid.");
            return false;
        }
        if (!StringUtils.hasText(userId)
                || !StringUtils.hasText(smsApiKey)
                || "YOUR_NOTIFY_LK_API_KEY".equalsIgnoreCase(smsApiKey)) {
            log.warn("SMS not sent because Notify.lk credentials are not configured.");
            return false;
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        MultiValueMap<String, String> map = new LinkedMultiValueMap<>();
        map.add("user_id", userId);
        map.add("api_key", smsApiKey);
        map.add("sender_id", senderId);
        map.add("to", formattedPhone);
        map.add("message", messageBody);

        HttpEntity<MultiValueMap<String, String>> request = new HttpEntity<>(map, headers);
        try {
            ResponseEntity<String> response = restTemplate.postForEntity(smsProviderUrl, request, String.class);
            if (response.getStatusCode().is2xxSuccessful()) {
                return true;
            }
            log.warn("Notify.lk did not accept the supplier SMS (HTTP {}).", response.getStatusCode());
        } catch (RestClientException ex) {
            log.warn("Notify.lk supplier SMS request failed: {}", ex.getClass().getSimpleName());
        } catch (IllegalArgumentException ex) {
            log.warn("Notify.lk supplier SMS configuration is invalid: {}", ex.getClass().getSimpleName());
        }
        return false;
    }

    private String formatSriLankanPhoneNumber(String phone) {
        if (phone == null) return "";
        String cleaned = phone.replaceAll("[^0-9]", "");
        if (cleaned.startsWith("94") && cleaned.length() == 11) {
            return cleaned;
        }
        if (cleaned.startsWith("0") && cleaned.length() == 10) {
            return "94" + cleaned.substring(1);
        }
        if (cleaned.length() == 9) {
            return "94" + cleaned;
        }
        return cleaned;
    }

    private static RestTemplate createRestTemplate() {
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        requestFactory.setConnectTimeout(Duration.ofSeconds(5));
        requestFactory.setReadTimeout(Duration.ofSeconds(10));
        return new RestTemplate(requestFactory);
    }
}
