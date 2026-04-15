package com.gramindhan.controller;

import com.gramindhan.dto.HealthStatus;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequiredArgsConstructor
@Tag(name = "Health", description = "Health check endpoint")
public class HealthController {

    private final DataSource dataSource;
    private final StringRedisTemplate redisTemplate;

    @GetMapping("/health")
    @Operation(summary = "System health check")
    public ResponseEntity<HealthStatus> health() {
        Map<String, HealthStatus.ComponentHealth> components = new LinkedHashMap<>();

        // PostgreSQL health
        components.put("database", checkDatabase());

        // Redis health
        components.put("redis", checkRedis());

        // AI provider — static for now
        components.put("aiProvider", HealthStatus.ComponentHealth.builder()
                .status("UP").provider("claude").build());

        // Bhashini — static for now
        components.put("bhashiniAPI", HealthStatus.ComponentHealth.builder()
                .status("UP").build());

        boolean allUp = components.values().stream()
                .allMatch(c -> "UP".equals(c.getStatus()));

        HealthStatus status = HealthStatus.builder()
                .status(allUp ? "UP" : "DEGRADED")
                .timestamp(Instant.now())
                .components(components)
                .build();

        return ResponseEntity.ok(status);
    }

    private HealthStatus.ComponentHealth checkDatabase() {
        long start = System.currentTimeMillis();
        try (Connection conn = dataSource.getConnection()) {
            conn.createStatement().execute("SELECT 1");
            return HealthStatus.ComponentHealth.builder()
                    .status("UP")
                    .latencyMs(System.currentTimeMillis() - start)
                    .build();
        } catch (Exception e) {
            return HealthStatus.ComponentHealth.builder()
                    .status("DOWN")
                    .error(e.getMessage())
                    .latencyMs(System.currentTimeMillis() - start)
                    .build();
        }
    }

    private HealthStatus.ComponentHealth checkRedis() {
        long start = System.currentTimeMillis();
        try {
            redisTemplate.getConnectionFactory().getConnection().ping();
            return HealthStatus.ComponentHealth.builder()
                    .status("UP")
                    .latencyMs(System.currentTimeMillis() - start)
                    .build();
        } catch (Exception e) {
            return HealthStatus.ComponentHealth.builder()
                    .status("DOWN")
                    .error(e.getMessage())
                    .latencyMs(System.currentTimeMillis() - start)
                    .build();
        }
    }
}
