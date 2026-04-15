package com.gramindhan.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.annotation.Order;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Duration;

/**
 * Redis-based rate limiting per session and per IP.
 */
@Component
@Order(0)
@RequiredArgsConstructor
@Slf4j
public class RateLimitFilter extends OncePerRequestFilter {

    private final StringRedisTemplate redisTemplate;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {

        String path = request.getRequestURI();

        // Skip rate limiting for health and swagger
        if (path.startsWith("/health") || path.startsWith("/swagger") || path.startsWith("/v3/api-docs")) {
            chain.doFilter(request, response);
            return;
        }

        try {
            String sessionId = request.getHeader("X-Session-ID");
            String clientIp = getClientIp(request);

            // Per-session chat rate limit: 30 req/min
            if (path.contains("/chat/") && sessionId != null) {
                if (!checkRateLimit("ratelimit:chat:" + sessionId, 30, Duration.ofMinutes(1))) {
                    sendTooManyRequests(response, 60);
                    return;
                }
            }

            // Per-session booking rate limit: 10 req/hour
            if (path.contains("/booking/") && sessionId != null) {
                if (!checkRateLimit("ratelimit:booking:" + sessionId, 10, Duration.ofHours(1))) {
                    sendTooManyRequests(response, 3600);
                    return;
                }
            }

            // Per-IP session init rate limit: 5 req/min
            if (path.contains("/session/init") && clientIp != null) {
                if (!checkRateLimit("ratelimit:init:" + clientIp, 5, Duration.ofMinutes(1))) {
                    sendTooManyRequests(response, 60);
                    return;
                }
            }
        } catch (Exception e) {
            // If Redis is unavailable, allow the request through (degraded mode)
            log.warn("Rate limit check failed (Redis unavailable?): {}", e.getMessage());
        }

        chain.doFilter(request, response);
    }

    private boolean checkRateLimit(String key, int maxRequests, Duration window) {
        try {
            Long count = redisTemplate.opsForValue().increment(key);
            if (count != null && count == 1) {
                redisTemplate.expire(key, window);
            }
            return count == null || count <= maxRequests;
        } catch (Exception e) {
            log.warn("Redis rate limit failed for key {}: {}", key, e.getMessage());
            return true; // Allow on Redis failure
        }
    }

    private void sendTooManyRequests(HttpServletResponse response, int retryAfterSeconds) throws IOException {
        response.setStatus(429);
        response.setHeader("Retry-After", String.valueOf(retryAfterSeconds));
        response.setHeader("X-RateLimit-Remaining", "0");
        response.setContentType("application/json");
        response.getWriter().write(
                "{\"success\":false,\"error\":{\"code\":\"RATE_LIMIT_EXCEEDED\"," +
                        "\"message\":\"Thoda ruko — bahut tez request aa rahi hain. " + retryAfterSeconds + " seconds baad dobara karein.\"}}");
    }

    private String getClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
