package com.example.back_end.service;

import jakarta.mail.Message;
import jakarta.mail.Session;
import jakarta.mail.internet.MimeMessage;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.client.RestTemplate;

import java.util.Properties;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.jsonPath;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.method;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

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
    void sendOtpEmailUsesEmailJsTemplateWhenConfigured() {
        MailService mailService = new MailService();
        RestTemplate restTemplate = (RestTemplate) ReflectionTestUtils.getField(mailService, "restTemplate");
        JavaMailSender mailSender = mock(JavaMailSender.class);
        ReflectionTestUtils.setField(mailService, "mailSender", mailSender);
        MockRestServiceServer server = MockRestServiceServer.createServer(restTemplate);
        ReflectionTestUtils.setField(mailService, "emailJsServiceId", "service-id");
        ReflectionTestUtils.setField(mailService, "emailJsTemplateId", "template-id");
        ReflectionTestUtils.setField(mailService, "emailJsPublicKey", "public-key");
        ReflectionTestUtils.setField(mailService, "emailJsPrivateKey", "private-key");

        server.expect(requestTo("https://api.emailjs.com/api/v1.0/email/send"))
                .andExpect(method(HttpMethod.POST))
                .andExpect(jsonPath("$.service_id").value("service-id"))
                .andExpect(jsonPath("$.template_id").value("template-id"))
                .andExpect(jsonPath("$.user_id").value("public-key"))
                .andExpect(jsonPath("$.accessToken").value("private-key"))
                .andExpect(jsonPath("$.template_params.to_email").value("user@example.com"))
                .andExpect(jsonPath("$.template_params.message").value(
                        org.hamcrest.Matchers.containsString("123456")))
                .andRespond(withSuccess("OK", MediaType.TEXT_PLAIN));

        mailService.sendOtpEmail("user@example.com", "123456");

        server.verify();
        verifyNoInteractions(mailSender);
    }
}
