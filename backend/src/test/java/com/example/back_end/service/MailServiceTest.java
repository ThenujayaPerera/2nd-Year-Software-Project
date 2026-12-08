package com.example.back_end.service;

import jakarta.mail.Message;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Properties;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class MailServiceTest {

    @Test
    void sendOtpEmail_shouldFallbackToSmtpWhenResendIsNotConfigured() throws Exception {
        MailService mailService = new MailService();
        JavaMailSender mailSender = mock(JavaMailSender.class);
        MimeMessage message = new MimeMessage(Session.getInstance(new Properties()));

        ReflectionTestUtils.setField(mailService, "mailSender", mailSender);
        ReflectionTestUtils.setField(mailService, "resendApiKey", "");
        ReflectionTestUtils.setField(mailService, "fromEmail", "");
        when(mailSender.createMimeMessage()).thenReturn(message);

        mailService.sendOtpEmail("user@example.com", "123456");

        verify(mailSender).send(message);
        assertEquals("NVSHOP.LK - Email Verification Code: 123456", message.getSubject());
        assertEquals("user@example.com", message.getRecipients(Message.RecipientType.TO)[0].toString());
    }

    @Test
    void sendOtpEmailUsesVerifiedSenderForResendSmtpLogin() throws Exception {
        MailService mailService = new MailService();
        JavaMailSender mailSender = mock(JavaMailSender.class);
        MimeMessage message = new MimeMessage(Session.getInstance(new Properties()));

        ReflectionTestUtils.setField(mailService, "mailSender", mailSender);
        ReflectionTestUtils.setField(mailService, "resendApiKey", "");
        ReflectionTestUtils.setField(mailService, "fromEmail", "orders@example.com");
        ReflectionTestUtils.setField(mailService, "smtpUsername", "resend");
        ReflectionTestUtils.setField(mailService, "smtpFromEmail", "");
        when(mailSender.createMimeMessage()).thenReturn(message);

        mailService.sendOtpEmail("user@example.com", "123456");

        verify(mailSender).send(message);
        assertEquals("orders@example.com", message.getFrom()[0].toString());
    }
}
