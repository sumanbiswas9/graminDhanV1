package com.gramindhan.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class FeatureFlagService {

    private final StringRedisTemplate redisTemplate;

    private static final String FLAG_KEY = "admin:featureflags";

    // Default flags
    private static final Map<String, String> DEFAULT_FLAGS = Map.of(
            "niraksharMode", "true",
            "voiceMode", "true",
            "aaIntegrationEnabled", "true",
            "quizEnabled", "true",
            "ocrEnabled", "true",
            "whatsappShareEnabled", "true",
            "bankComparatorEnabled", "true",
            "maturityReminderEnabled", "true"
    );

    /**
     * Get all feature flags. Falls back to defaults if Redis is unavailable.
     */
    public Map<String, String> getAllFlags() {
        try {
            Map<Object, Object> stored = redisTemplate.opsForHash().entries(FLAG_KEY);
            if (stored.isEmpty()) {
                // Initialise with defaults
                redisTemplate.opsForHash().putAll(FLAG_KEY, DEFAULT_FLAGS);
                return new LinkedHashMap<>(DEFAULT_FLAGS);
            }
            Map<String, String> result = new LinkedHashMap<>();
            stored.forEach((k, v) -> result.put(k.toString(), v.toString()));
            return result;
        } catch (Exception e) {
            log.warn("Redis unavailable for feature flags, returning defaults: {}", e.getMessage());
            return new LinkedHashMap<>(DEFAULT_FLAGS);
        }
    }

    /**
     * Get a single feature flag value.
     */
    public boolean isEnabled(String flag) {
        try {
            Object value = redisTemplate.opsForHash().get(FLAG_KEY, flag);
            if (value != null) return "true".equalsIgnoreCase(value.toString());
        } catch (Exception e) {
            log.warn("Redis lookup failed for flag {}: {}", flag, e.getMessage());
        }
        return "true".equalsIgnoreCase(DEFAULT_FLAGS.getOrDefault(flag, "false"));
    }

    /**
     * Toggle a feature flag.
     */
    public Map<String, String> toggleFlag(String flag, boolean enabled) {
        try {
            redisTemplate.opsForHash().put(FLAG_KEY, flag, String.valueOf(enabled));
            log.info("Feature flag '{}' set to {}", flag, enabled);
        } catch (Exception e) {
            log.warn("Failed to update feature flag '{}': {}", flag, e.getMessage());
        }
        return getAllFlags();
    }
}
