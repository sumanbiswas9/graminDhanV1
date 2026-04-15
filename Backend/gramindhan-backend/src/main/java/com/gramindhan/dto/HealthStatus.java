package com.gramindhan.dto;

import lombok.*;

import java.time.Instant;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class HealthStatus {

    private String status;
    private Instant timestamp;
    private Map<String, ComponentHealth> components;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ComponentHealth {
        private String status;
        private Long latencyMs;
        private String provider;
        private String error;
    }
}
