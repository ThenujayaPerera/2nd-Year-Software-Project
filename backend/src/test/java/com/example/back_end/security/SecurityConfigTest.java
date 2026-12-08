package com.example.back_end.security;

import com.example.back_end.config.SecurityConfig;
import com.example.back_end.controller.HealthController;
import com.example.back_end.service.TokenRevocationService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.cache.CacheManager;
import org.springframework.cache.concurrent.ConcurrentMapCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.util.ReflectionTestUtils;
import org.mockito.Mockito;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;

@WebMvcTest(controllers = HealthController.class)
@Import({
        SecurityConfig.class,
        JwtAuthenticationFilter.class,
        JwtTokenService.class,
        SecurityConfigTest.TestCacheConfiguration.class,
        SecurityConfigTest.TestCacheConfiguration.TestAdminController.class
})
@TestPropertySource(properties = "app.security.jwt-secret=0123456789abcdef0123456789abcdef")
class SecurityConfigTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtTokenService tokenService;

    @Autowired
    private TokenRevocationService tokenRevocationService;

    @TestConfiguration
    static class TestCacheConfiguration {
        @Bean
        CacheManager cacheManager() {
            return new ConcurrentMapCacheManager();
        }

        @Bean
        TokenRevocationService tokenRevocationService() {
            return Mockito.mock(TokenRevocationService.class);
        }

        @RestController
        static class TestAdminController {
            @GetMapping("/api/admin/test")
            ResponseEntity<Void> adminResource() {
                return ResponseEntity.ok().build();
            }

            @GetMapping("/api/purchase-orders/test")
            ResponseEntity<Void> purchaseOrderResource() {
                return ResponseEntity.ok().build();
            }
        }
    }

    @Test
    void publicHealthEndpointDoesNotRequireToken() throws Exception {
        mockMvc.perform(get("/api/health")).andExpect(status().isOk());
    }

    @Test
    void adminEndpointRejectsAnonymousRequest() throws Exception {
        mockMvc.perform(get("/api/admin/test"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void adminEndpointRejectsCustomerRole() throws Exception {
        String token = tokenService.createToken(1L, "user@example.com", "USER", false);

        mockMvc.perform(get("/api/admin/test")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminRolePassesAuthorization() throws Exception {
        String token = tokenService.createToken(1L, "admin@example.com", "ADMIN", true);
        assertEquals("ADMIN", tokenService.parseToken(token).role());

        mockMvc.perform(get("/api/admin/test")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());
    }

    @Test
    void purchaseOrdersRequireAdministratorRole() throws Exception {
        mockMvc.perform(get("/api/purchase-orders/test"))
                .andExpect(status().isUnauthorized());

        String customerToken = tokenService.createToken(1L, "user@example.com", "USER", false);
        mockMvc.perform(get("/api/purchase-orders/test")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        String adminToken = tokenService.createToken(1L, "admin@example.com", "ADMIN", true);
        mockMvc.perform(get("/api/purchase-orders/test")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void revokedAdminTokenIsRejected() throws Exception {
        String token = tokenService.createToken(1L, "admin@example.com", "ADMIN", true);
        String tokenId = tokenService.parseToken(token).tokenId();
        when(tokenRevocationService.isRevoked(tokenId)).thenReturn(true);

        mockMvc.perform(get("/api/admin/test")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void logoutRequiresAuthentication() throws Exception {
        mockMvc.perform(post("/api/auth/logout"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void wildcardCorsOriginsAreRejected() {
        SecurityConfig config = new SecurityConfig();
        ReflectionTestUtils.setField(config, "corsAllowedOrigins", "*");

        assertThrows(IllegalStateException.class, config::corsConfigurationSource);
    }
}
