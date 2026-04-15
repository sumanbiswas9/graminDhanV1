package com.gramindhan.service;

import com.gramindhan.model.OcrResult;
import com.gramindhan.repository.OcrResultRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class OcrService {

    private final OcrResultRepository ocrResultRepository;
    private final WebClient.Builder webClientBuilder;
    private final ObjectMapper objectMapper;

    @Value("${ai.gemini.api-key:}")
    private String geminiApiKey;

    @Value("${ai.gemini.base-url}")
    private String geminiBaseUrl;

    /**
     * Process a KYC document image using Gemini Vision API.
     * Extracts name, DOB, and document number from Aadhaar/PAN cards.
     */
    public Map<String, Object> processDocument(MultipartFile file, String sessionId, String documentType) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("sessionId", sessionId);
        result.put("documentType", documentType);
        result.put("processedAt", Instant.now().toString());

        if (geminiApiKey == null || geminiApiKey.isBlank()) {
            log.warn("Gemini API key not configured — returning stub OCR result");
            result.put("success", false);
            result.put("message", "OCR service requires Gemini API key. KYC verified manually.");
            result.put("extractedData", Map.of());
            return result;
        }

        try {
            byte[] imageBytes = file.getBytes();
            String base64Image = Base64.getEncoder().encodeToString(imageBytes);
            String mimeType = file.getContentType() != null ? file.getContentType() : "image/jpeg";

            String prompt = buildOcrPrompt(documentType);

            Map<String, Object> requestBody = Map.of(
                    "contents", List.of(Map.of(
                            "parts", List.of(
                                    Map.of("text", prompt),
                                    Map.of("inline_data", Map.of(
                                            "mime_type", mimeType,
                                            "data", base64Image
                                    ))
                            )
                    )),
                    "generationConfig", Map.of(
                            "maxOutputTokens", 300,
                            "temperature", 0.1
                    )
            );

            String response = webClientBuilder.build()
                    .post()
                    .uri(geminiBaseUrl + "/models/gemini-2.0-flash:generateContent?key=" + geminiApiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .bodyValue(requestBody)
                    .retrieve()
                    .bodyToMono(String.class)
                    .timeout(Duration.ofSeconds(15))
                    .block();

            Map<String, String> extracted = parseGeminiResponse(response);

            // Save to MongoDB (matches OcrResult model: extractedData, confidence, processedAt)
            OcrResult ocrResult = OcrResult.builder()
                    .sessionId(sessionId)
                    .documentType(documentType)
                    .extractedData(extracted)
                    .confidence(0.85)
                    .processedAt(Instant.now())
                    .build();
            ocrResultRepository.save(ocrResult);

            result.put("success", true);
            result.put("extractedData", extracted);
            result.put("ocrResultId", ocrResult.getId());

        } catch (Exception e) {
            log.error("OCR processing failed: {}", e.getMessage());
            result.put("success", false);
            result.put("message", "Document processing failed. Please verify KYC manually.");
            result.put("extractedData", Map.of());
        }

        return result;
    }

    private String buildOcrPrompt(String documentType) {
        return switch (documentType.toLowerCase()) {
            case "aadhaar" -> """
                    Extract the following from this Aadhaar card image:
                    1. Full Name
                    2. Date of Birth (format: DD/MM/YYYY)
                    3. Aadhaar Number (12 digits)
                    
                    Return ONLY a JSON object with keys: name, dob, documentNumber
                    If any field is not readable, use empty string.
                    """;
            case "pan" -> """
                    Extract the following from this PAN card image:
                    1. Full Name
                    2. Date of Birth (format: DD/MM/YYYY)
                    3. PAN Number (10 characters)
                    
                    Return ONLY a JSON object with keys: name, dob, documentNumber
                    If any field is not readable, use empty string.
                    """;
            default -> """
                    Extract the following from this identity document:
                    1. Full Name
                    2. Date of Birth
                    3. Document/ID Number
                    
                    Return ONLY a JSON object with keys: name, dob, documentNumber
                    If any field is not readable, use empty string.
                    """;
        };
    }

    private Map<String, String> parseGeminiResponse(String response) {
        try {
            JsonNode root = objectMapper.readTree(response);
            JsonNode candidates = root.get("candidates");
            if (candidates != null && candidates.isArray() && !candidates.isEmpty()) {
                JsonNode content = candidates.get(0).get("content");
                if (content != null) {
                    JsonNode parts = content.get("parts");
                    if (parts != null && parts.isArray() && !parts.isEmpty()) {
                        String text = parts.get(0).get("text").asText();
                        // Try to parse as JSON by sanitizing markdown blocks
                        int startIndex = text.indexOf("{");
                        int endIndex = text.lastIndexOf("}");
                        if (startIndex != -1 && endIndex != -1 && endIndex >= startIndex) {
                            text = text.substring(startIndex, endIndex + 1);
                        } else {
                            text = text.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();
                        }
                        JsonNode parsed = objectMapper.readTree(text);
                        Map<String, String> result = new LinkedHashMap<>();
                        if (parsed.has("name")) result.put("name", parsed.get("name").asText());
                        if (parsed.has("dob")) result.put("dob", parsed.get("dob").asText());
                        if (parsed.has("documentNumber")) result.put("documentNumber", parsed.get("documentNumber").asText());
                        return result;
                    }
                }
            }
        } catch (Exception e) {
            log.warn("Failed to parse Gemini OCR response: {}", e.getMessage());
        }
        return Map.of("name", "", "dob", "", "documentNumber", "");
    }
}
