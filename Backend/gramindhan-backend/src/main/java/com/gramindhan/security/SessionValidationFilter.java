package com.gramindhan.security;

import com.gramindhan.repository.SessionRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.UUID;

/**
 * Validates X-Session-ID header for all session-bound endpoints.
 * Public endpoints (session init, health, swagger, admin auth) are excluded.
 */
@Component
@Order(1)
@RequiredArgsConstructor
@Slf4j
public class SessionValidationFilter extends OncePerRequestFilter {

    private final SessionRepository sessionRepository;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String path = request.getRequestURI();

        // Skip session validation for public endpoints
        if (isPublicPath(path) || "OPTIONS".equalsIgnoreCase(request.getMethod())) {
            chain.doFilter(request, response);
            return;
        }

        // Validate session header
        String sessionId = request.getHeader("X-Session-ID");
        if (sessionId == null || sessionId.isBlank()) {
            sendError(response, 401, "X-Session-ID header is required");
            return;
        }

        try {
            UUID uuid = UUID.fromString(sessionId);
            boolean exists = sessionRepository.existsByIdAndExpiresAtAfter(uuid, Instant.now());
            if (!exists) {
                sendError(response, 401, "Session expired or invalid. Please create a new session.");
                return;
            }
        } catch (IllegalArgumentException e) {
            sendError(response, 400, "Invalid session ID format");
            return;
        }

        chain.doFilter(request, response);
    }

    private boolean isPublicPath(String path) {
        return path.startsWith("/api/v1/session") ||
                path.startsWith("/api/v1/language") ||
                path.startsWith("/api/v1/fd-rates") ||
                path.startsWith("/api/v1/admin") ||
                path.startsWith("/health") ||
                path.startsWith("/swagger-ui") ||
                path.startsWith("/v3/api-docs") ||
                path.equals("/");
    }

    private void sendError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write(
                "{\"success\":false,\"error\":{\"code\":\"SESSION_INVALID\",\"message\":\"" + message + "\"}}");
    }
}
