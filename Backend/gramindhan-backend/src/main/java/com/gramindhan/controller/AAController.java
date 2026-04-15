package com.gramindhan.controller;

import com.gramindhan.dto.*;
import com.gramindhan.service.AAService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/aa")
@RequiredArgsConstructor
@Tag(name = "Account Aggregator", description = "AA consent and idle money endpoints")
public class AAController {

    private final AAService aaService;

    @PostMapping("/consent/initiate")
    @Operation(summary = "Initiate AA consent flow")
    public ResponseEntity<ApiResponse<AAConsentResponseDTO>> initiateConsent(
            @Valid @RequestBody AAConsentRequestDTO request
    ) {
        AAConsentResponseDTO result = aaService.initiateConsent(request);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/consent/{consentHandle}/status")
    @Operation(summary = "Poll consent approval status")
    public ResponseEntity<ApiResponse<Map<String, String>>> getConsentStatus(
            @PathVariable String consentHandle
    ) {
        String status = aaService.getConsentStatus(consentHandle);
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "status", status,
                "consentHandle", consentHandle
        )));
    }

    @GetMapping("/insights/{sessionId}")
    @Operation(summary = "Get idle money insights")
    public ResponseEntity<ApiResponse<AAInsightResponseDTO>> getInsights(
            @PathVariable String sessionId,
            @RequestParam(defaultValue = "hindi") String languageCode
    ) {
        AAInsightResponseDTO result = aaService.getInsights(sessionId, languageCode);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }
}
