package com.example.back_end.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestTemplate;

import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.content;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;


class SmsServiceTest {

    private SmsService smsService;

    @BeforeEach
    void setUp() {
        smsService = new SmsService();
    }

    @Test
    void doesNotReportSuccessWhenNotifyCredentialsAreMissing() {
        assertFalse(smsService.sendTextMessage("0771234567", "Purchase order details"));
    }

    @Test
    void doesNotSendWhenSupplierPhoneNumberIsInvalid() {
        assertFalse(smsService.sendTextMessage("not-a-phone-number", "Purchase order details"));
    }

    @Test
    void doesNotReportOtpDeliveryWhenNotifyCredentialsAreMissing() {
        assertFalse(smsService.sendOtpSms("0771234567", "123456"));
    }

    @Test
    void sendsOtpBySmsToFormattedSriLankanMobileNumber() {
        RestTemplate restTemplate = (RestTemplate) ReflectionTestUtils.getField(smsService, "restTemplate");
        MockRestServiceServer server = MockRestServiceServer.bindTo(restTemplate).build();
        ReflectionTestUtils.setField(smsService, "userId", "test-user");
        ReflectionTestUtils.setField(smsService, "smsApiKey", "test-key");
        ReflectionTestUtils.setField(smsService, "senderId", "NVSHOP");
        ReflectionTestUtils.setField(smsService, "smsProviderUrl", "https://notify.test/send");

        server.expect(requestTo("https://notify.test/send"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(content().string(containsString("to=94771234567")))
                .andExpect(content().string(containsString("123456")))
                .andRespond(withSuccess("OK", MediaType.TEXT_PLAIN));

        assertTrue(smsService.sendOtpSms("0771234567", "123456"));
        server.verify();
    }
}
