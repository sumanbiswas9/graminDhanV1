package com.gramindhan.service;

import com.gramindhan.dto.AAConsentRequestDTO;
import com.gramindhan.dto.AAConsentResponseDTO;
import com.gramindhan.dto.AAInsightResponseDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AAService {

    private final StringRedisTemplate redisTemplate;

    @Value("${aa.base-url}")
    private String aaBaseUrl;

    @Value("${aa.consent-expiry-days}")
    private int consentExpiryDays;

    /**
     * Initiate AA consent flow.
     * For hackathon, this returns simulated consent data.
     */
    public AAConsentResponseDTO initiateConsent(AAConsentRequestDTO request) {
        String consentHandle = UUID.randomUUID().toString();

        // Store consent in Redis
        try {
            String cacheKey = "aa:consent:" + request.getSessionId();
            redisTemplate.opsForValue().set(cacheKey, consentHandle + "|PENDING",
                    Duration.ofDays(consentExpiryDays));
        } catch (Exception e) {
            log.warn("Failed to cache AA consent: {}", e.getMessage());
        }

        return AAConsentResponseDTO.builder()
                .consentHandle(consentHandle)
                .consentRedirectUrl(aaBaseUrl + "/consent/" + consentHandle)
                .expiresAt(Instant.now().plusSeconds(consentExpiryDays * 86400L).toString())
                .build();
    }

    /**
     * Check consent status.
     * For hackathon, simulates approval after first check.
     */
    public String getConsentStatus(String consentHandle) {
        // For demo, auto-approve
        return "APPROVED";
    }

    /**
     * Get idle money insights.
     * For hackathon, returns simulated data.
     */
    public AAInsightResponseDTO getInsights(String sessionId, String languageCode) {
        AAInsightResponseDTO.IdleMoneyInsight insight = AAInsightResponseDTO.IdleMoneyInsight.builder()
                .estimatedIdleAmount(20000.0)
                .daysSinceSignificantActivity(95)
                .nudgeMessage(getNudgeMessage(languageCode, 20000))
                .build();

        return AAInsightResponseDTO.builder()
                .idleMoneyDetected(true)
                .insights(List.of(insight))
                .dataFetchedAt(Instant.now().toString())
                .build();
    }

    private String getNudgeMessage(String languageCode, double amount) {
        return switch (languageCode) {
            case "bhojpuri" -> String.format("Aapke ₹%.0f so rahe baa. Yahan lagayin toh khad-beej ke paise nikal aayenge.", amount);
            case "hindi" -> String.format("Aapke ₹%.0f so rahe hain. Yahan lagao toh faida hoga.", amount);
            case "bengali" -> String.format("Apnar ₹%.0f ghoomaachhe. Ekhane laagaan kore laabh korte paaren.", amount);
            case "english" -> String.format("₹%.0f is sitting idle in your account. Invest it to earn extra returns.", amount);
            default -> String.format("Aapke ₹%.0f so rahe hain. Yahan lagao toh faida hoga.", amount);
        };
    }
}
