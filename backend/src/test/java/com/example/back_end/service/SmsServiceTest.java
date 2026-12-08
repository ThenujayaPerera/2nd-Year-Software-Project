package com.example.back_end.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertFalse;

class SmsServiceTest {

    @Test
    void doesNotReportSuccessWhenNotifyCredentialsAreMissing() {
        SmsService smsService = new SmsService();

        assertFalse(smsService.sendTextMessage("0771234567", "Purchase order details"));
    }

    @Test
    void doesNotSendWhenSupplierPhoneNumberIsInvalid() {
        SmsService smsService = new SmsService();

        assertFalse(smsService.sendTextMessage("not-a-phone-number", "Purchase order details"));
    }
}
