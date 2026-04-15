package com.gramindhan.controller;

import com.gramindhan.dto.*;
import com.gramindhan.service.LanguageDetectionService;
import com.gramindhan.util.RegionLanguageMapper;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/language")
@RequiredArgsConstructor
@Tag(name = "Language", description = "Language detection and listing")
public class LanguageController {

    private final LanguageDetectionService languageDetectionService;

    @PostMapping("/detect")
    @Operation(summary = "Detect language from GPS, IP, or browser")
    public ResponseEntity<ApiResponse<LanguageDetectResponseDTO>> detectLanguage(
            @RequestBody LanguageDetectRequestDTO request
    ) {
        LanguageDetectResponseDTO result = languageDetectionService.detect(
                request.getLatitude(), request.getLongitude(),
                request.getIpAddress(), request.getBrowserLanguage()
        );
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/supported")
    @Operation(summary = "List all supported languages")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getSupportedLanguages() {
        List<Map<String, Object>> languages = List.of(
                Map.of("code", "bhojpuri", "displayName", "भोजपुरी", "script", "devanagari", "ttsSupported", true, "sttSupported", true),
                Map.of("code", "hindi", "displayName", "हिन्दी", "script", "devanagari", "ttsSupported", true, "sttSupported", true),
                Map.of("code", "bengali", "displayName", "বাংলা", "script", "bengali", "ttsSupported", true, "sttSupported", true),
                Map.of("code", "marathi", "displayName", "मराठी", "script", "devanagari", "ttsSupported", true, "sttSupported", true),
                Map.of("code", "english", "displayName", "English", "script", "latin", "ttsSupported", true, "sttSupported", true)
        );
        return ResponseEntity.ok(ApiResponse.ok(Map.of("languages", languages)));
    }
}
