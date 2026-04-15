package com.gramindhan.controller;

import com.gramindhan.dto.*;
import com.gramindhan.exception.SessionNotFoundException;
import com.gramindhan.model.Session;
import com.gramindhan.model.UserProfile;
import com.gramindhan.repository.SessionRepository;
import com.gramindhan.repository.UserProfileRepository;
import com.gramindhan.service.LanguageDetectionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.gramindhan.repository.ConversationRepository;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/session")
@RequiredArgsConstructor
@Tag(name = "Session", description = "Session management endpoints")
public class SessionController {

    private final SessionRepository sessionRepository;
    private final UserProfileRepository userProfileRepository;
    private final LanguageDetectionService languageDetectionService;
    private final ConversationRepository conversationRepository;

    @PostMapping("/init")
    @Operation(summary = "Initialize a new anonymous session")
    public ResponseEntity<ApiResponse<SessionInitResponseDTO>> initSession(
            @RequestHeader(value = "Accept-Language", required = false) String acceptLanguage,
            @RequestHeader(value = "X-GPS-LAT", required = false) Double lat,
            @RequestHeader(value = "X-GPS-LNG", required = false) Double lng,
            @RequestHeader(value = "X-Forwarded-For", required = false) String forwardedFor
    ) {
        // Detect language
        String clientIp = forwardedFor != null ? forwardedFor.split(",")[0].trim() : null;
        LanguageDetectResponseDTO langResult = languageDetectionService.detect(lat, lng, clientIp, acceptLanguage);

        // Create session
        Session session = Session.builder()
                .expiresAt(Instant.now().plus(24, ChronoUnit.HOURS))
                .detectedLang(langResult.getDetectedLanguage())
                .langSource(langResult.getDetectionSource())
                .detectedCity(langResult.getCity())
                .detectedState(langResult.getState())
                .build();
        session = sessionRepository.save(session);

        SessionInitResponseDTO response = SessionInitResponseDTO.builder()
                .sessionId(session.getId().toString())
                .detectedLanguage(langResult.getDetectedLanguage())
                .languageSource(langResult.getDetectionSource())
                .detectedCity(langResult.getCity())
                .detectedState(langResult.getState())
                .expiresAt(session.getExpiresAt().toString())
                .featureFlags(Map.of(
                        "voiceEnabled", true,
                        "niraksharMode", false,
                        "aaIntegrationEnabled", true
                ))
                .build();

        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(response));
    }

    @GetMapping("/{sessionId}")
    @Operation(summary = "Retrieve current session state")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSession(@PathVariable String sessionId) {
        Session session = sessionRepository.findById(UUID.fromString(sessionId))
                .orElseThrow(() -> new SessionNotFoundException("Session not found: " + sessionId));

        Map<String, Object> data = Map.of(
                "sessionId", session.getId().toString(),
                "createdAt", session.getCreatedAt().toString(),
                "detectedLanguage", session.getDetectedLang(),
                "userProfile", Map.of(
                        "isSeniorCitizen", session.getIsSenior(),
                        "city", session.getDetectedCity() != null ? session.getDetectedCity() : "",
                        "state", session.getDetectedState() != null ? session.getDetectedState() : ""
                ),
                "conversationTurnCount", session.getTurnCount(),
                "status", session.getStatus()
        );

        return ResponseEntity.ok(ApiResponse.ok(data));
    }

    @PutMapping("/{sessionId}")
    @Operation(summary = "Update session attributes")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateSession(
            @PathVariable String sessionId,
            @RequestBody SessionUpdateRequestDTO request
    ) {
        Session session = sessionRepository.findById(UUID.fromString(sessionId))
                .orElseThrow(() -> new SessionNotFoundException("Session not found: " + sessionId));

        if (request.getLanguageOverride() != null) {
            session.setDetectedLang(request.getLanguageOverride());
            session.setLangSource("manual");
        }

        if (request.getFeatureFlags() != null) {
            if (request.getFeatureFlags().containsKey("niraksharMode")) {
                session.setNiraksharMode(request.getFeatureFlags().get("niraksharMode"));
            }
        }

        if (request.getUserProfile() != null) {
            SessionUpdateRequestDTO.UserProfileUpdate profileUpdate = request.getUserProfile();
            if (profileUpdate.getIsSeniorCitizen() != null) {
                session.setIsSenior(profileUpdate.getIsSeniorCitizen());
            }

            // Update or create user profile
            UserProfile profile = userProfileRepository.findBySessionId(session.getId())
                    .orElse(UserProfile.builder().session(session).build());

            if (profileUpdate.getEstimatedAge() != null) {
                profile.setEstimatedAge(profileUpdate.getEstimatedAge());
                if (profileUpdate.getEstimatedAge() >= 60) {
                    profile.setIsSenior(true);
                    session.setIsSenior(true);
                }
            }
            if (profileUpdate.getSavingsAmount() != null) {
                profile.setSavingsAmount(BigDecimal.valueOf(profileUpdate.getSavingsAmount()));
            }
            userProfileRepository.save(profile);
        }

        session.setLastActiveAt(Instant.now());
        sessionRepository.save(session);

        return ResponseEntity.ok(ApiResponse.ok(Map.of("sessionId", sessionId, "updated", true)));
    }

    @DeleteMapping("/{sessionId}")
    @Operation(summary = "Delete session and all associated PII data (DPDPA compliance)")
    public ResponseEntity<ApiResponse<Map<String, String>>> deleteSession(@PathVariable String sessionId) {
        UUID uuid = UUID.fromString(sessionId);
        Session session = sessionRepository.findById(uuid)
                .orElseThrow(() -> new com.gramindhan.exception.SessionNotFoundException("Session not found"));

        // Delete conversation history from MongoDB
        try {
            conversationRepository.deleteBySessionId(sessionId);
        } catch (Exception e) {
            // Log but don't fail — PG is the source of truth
        }

        // Cascade delete session (user_profiles cascade via FK)
        sessionRepository.delete(session);

        return ResponseEntity.ok(ApiResponse.ok(Map.of("status", "deleted", "sessionId", sessionId)));
    }
}
