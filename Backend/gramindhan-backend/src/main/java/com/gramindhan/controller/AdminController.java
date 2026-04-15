package com.gramindhan.controller;

import com.gramindhan.dto.*;
import com.gramindhan.model.AnalogyEntry;
import com.gramindhan.model.FDRate;
import com.gramindhan.repository.*;
import com.gramindhan.security.JwtTokenProvider;
import com.gramindhan.service.AnalogyEngineService;
import com.gramindhan.service.FDRateService;
import com.gramindhan.service.FeatureFlagService;
import com.gramindhan.service.RBICycleService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@Tag(name = "Admin", description = "Admin management endpoints")
public class AdminController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider tokenProvider;
    private final RBICycleService rbiCycleService;
    private final FDRateService fdRateService;
    private final FeatureFlagService featureFlagService;
    private final AnalogyEngineService analogyEngineService;
    private final SessionRepository sessionRepository;
    private final BookingRepository bookingRepository;
    private final FDRateRepository fdRateRepository;
    private final AnalogyRepository analogyRepository;

    @PostMapping("/auth/login")
    @Operation(summary = "Admin login")
    public ResponseEntity<ApiResponse<AdminLoginResponseDTO>> login(
            @Valid @RequestBody AdminLoginRequestDTO request
    ) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword())
        );
        String token = tokenProvider.generateToken(auth);

        AdminLoginResponseDTO response = AdminLoginResponseDTO.builder()
                .accessToken(token)
                .expiresIn(28800L)
                .tokenType("Bearer")
                .build();
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PutMapping("/rbi-stance")
    @Operation(summary = "Update RBI rate cycle flag")
    public ResponseEntity<ApiResponse<Map<String, String>>> updateRBIStance(
            @RequestBody Map<String, String> body
    ) {
        String stance = body.get("stance");
        rbiCycleService.updateStance(stance, "admin");
        return ResponseEntity.ok(ApiResponse.ok(Map.of("stance", stance, "updated", "true")));
    }

    @GetMapping("/analytics/overview")
    @Operation(summary = "Session and booking overview stats")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getAnalytics() {
        long activeSessions = sessionRepository.countActiveSessions();
        long confirmedBookings = bookingRepository.countConfirmedBookings();
        List<Object[]> bookingFunnel = bookingRepository.getBookingFunnel();
        List<Object[]> langDistribution = sessionRepository.getLanguageDistribution();

        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "activeSessions", activeSessions,
                "confirmedBookings", confirmedBookings,
                "bookingFunnel", bookingFunnel,
                "languageDistribution", langDistribution
        )));
    }

    @GetMapping("/analytics/drop-off")
    @Operation(summary = "Booking step drop-off analysis")
    public ResponseEntity<ApiResponse<List<Object[]>>> getDropOff() {
        return ResponseEntity.ok(ApiResponse.ok(bookingRepository.getDropOffAnalysis()));
    }

    @GetMapping("/sessions/active")
    @Operation(summary = "Count of active sessions")
    public ResponseEntity<ApiResponse<Map<String, Long>>> activeSessions() {
        return ResponseEntity.ok(ApiResponse.ok(Map.of("count", sessionRepository.countActiveSessions())));
    }

    // ===== NEW: FD Rate Management Endpoints =====

    @PostMapping("/fd-rates")
    @Operation(summary = "Add a new FD rate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addFDRate(@RequestBody Map<String, Object> body) {
        FDRate rate = FDRate.builder()
                .bank(null) // Bank identity resolved by bankId — service layer handles
                .tenorMonths((Integer) body.get("tenorMonths"))
                .ratePercent(new BigDecimal(body.get("ratePercent").toString()))
                .seniorRatePercent(new BigDecimal(body.get("seniorRatePercent").toString()))
                .minAmount(body.containsKey("minAmount") ? new BigDecimal(body.get("minAmount").toString()) : new BigDecimal("1000"))
                .maxAmount(body.containsKey("maxAmount") ? new BigDecimal(body.get("maxAmount").toString()) : null)
                .isTaxSaver(body.containsKey("isTaxSaver") && (Boolean) body.get("isTaxSaver"))
                .effectiveFrom(LocalDate.now())
                .isCurrent(true)
                .lastUpdatedBy("admin")
                .build();

        FDRate saved = fdRateRepository.save(rate);
        fdRateService.invalidateCache();

        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "rateId", saved.getId().toString(),
                "message", "FD rate added successfully"
        )));
    }

    @PutMapping("/fd-rates/{rateId}")
    @Operation(summary = "Update an existing FD rate")
    public ResponseEntity<ApiResponse<Map<String, Object>>> updateFDRate(
            @PathVariable UUID rateId,
            @RequestBody Map<String, Object> body
    ) {
        FDRate rate = fdRateRepository.findById(rateId)
                .orElseThrow(() -> new RuntimeException("Rate not found: " + rateId));

        if (body.containsKey("ratePercent")) rate.setRatePercent(new BigDecimal(body.get("ratePercent").toString()));
        if (body.containsKey("seniorRatePercent")) rate.setSeniorRatePercent(new BigDecimal(body.get("seniorRatePercent").toString()));
        if (body.containsKey("minAmount")) rate.setMinAmount(new BigDecimal(body.get("minAmount").toString()));
        if (body.containsKey("maxAmount")) rate.setMaxAmount(new BigDecimal(body.get("maxAmount").toString()));
        if (body.containsKey("isTaxSaver")) rate.setIsTaxSaver((Boolean) body.get("isTaxSaver"));
        if (body.containsKey("isCurrent")) rate.setIsCurrent((Boolean) body.get("isCurrent"));
        rate.setLastUpdatedBy("admin");

        fdRateRepository.save(rate);
        fdRateService.invalidateCache();

        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "rateId", rateId.toString(),
                "message", "FD rate updated successfully"
        )));
    }

    // ===== NEW: Analogy Dictionary Management =====

    @PutMapping("/analogy/{term}/{lang}")
    @Operation(summary = "Update analogy for a term in a specific language")
    public ResponseEntity<ApiResponse<Map<String, String>>> updateAnalogy(
            @PathVariable String term,
            @PathVariable String lang,
            @RequestBody Map<String, String> body
    ) {
        String analogyText = body.get("analogy");
        String shortForm = body.getOrDefault("shortForm", "");
        String audioText = body.getOrDefault("audioText", analogyText);

        AnalogyEntry entry = analogyRepository.findByTerm(term).orElse(null);
        if (entry == null) {
            // Create new entry
            entry = AnalogyEntry.builder()
                    .term(term)
                    .termDisplay(body.getOrDefault("termDisplay", term))
                    .category(body.getOrDefault("category", "general"))
                    .isActive(true)
                    .createdAt(Instant.now())
                    .translations(new java.util.HashMap<>())
                    .build();
        }

        AnalogyEntry.LanguageAnalogy langAnalogy = AnalogyEntry.LanguageAnalogy.builder()
                .analogy(analogyText)
                .shortForm(shortForm)
                .audioText(audioText)
                .build();

        entry.getTranslations().put(lang, langAnalogy);
        entry.setUpdatedAt(Instant.now());
        entry.setUpdatedBy("admin");

        analogyRepository.save(entry);

        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "term", term,
                "language", lang,
                "message", "Analogy updated successfully"
        )));
    }

    // ===== NEW: Feature Flag Management =====

    @GetMapping("/feature-flags")
    @Operation(summary = "List all feature flags")
    public ResponseEntity<ApiResponse<Map<String, String>>> getFeatureFlags() {
        return ResponseEntity.ok(ApiResponse.ok(featureFlagService.getAllFlags()));
    }

    @PutMapping("/feature-flags/{flag}")
    @Operation(summary = "Toggle a feature flag")
    public ResponseEntity<ApiResponse<Map<String, String>>> toggleFeatureFlag(
            @PathVariable String flag,
            @RequestBody Map<String, Object> body
    ) {
        boolean enabled = body.containsKey("enabled") && (Boolean) body.get("enabled");
        Map<String, String> updatedFlags = featureFlagService.toggleFlag(flag, enabled);
        return ResponseEntity.ok(ApiResponse.ok(updatedFlags));
    }
}
