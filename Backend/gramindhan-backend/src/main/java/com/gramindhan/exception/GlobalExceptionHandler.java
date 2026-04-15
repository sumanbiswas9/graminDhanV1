package com.gramindhan.exception;

import com.gramindhan.dto.ApiResponse;
import com.gramindhan.dto.ChatResponseDTO;
import com.gramindhan.dto.ErrorResponse;
import com.gramindhan.service.FaqService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
@RequiredArgsConstructor
@Slf4j
public class GlobalExceptionHandler {

    private final FaqService faqService;

    @ExceptionHandler(SessionNotFoundException.class)
    public ResponseEntity<ApiResponse<Void>> handleSessionNotFound(SessionNotFoundException ex) {
        log.warn("Session not found: {}", ex.getMessage());
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponse.error(new ErrorResponse(
                        "SESSION_NOT_FOUND",
                        "Aapka session expire ho gaya. Please reload karein.",
                        null)));
    }

    @ExceptionHandler(BhashiniAPIException.class)
    public ResponseEntity<ApiResponse<Void>> handleBhashiniFailure(BhashiniAPIException ex) {
        log.error("Bhashini API error: {}", ex.getMessage());
        return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE)
                .body(ApiResponse.error(new ErrorResponse(
                        "VOICE_UNAVAILABLE",
                        "Abhi voice service available nahi hai. Text mein baat karein.",
                        null)));
    }

    @ExceptionHandler(AIProviderException.class)
    public ResponseEntity<ApiResponse<ChatResponseDTO>> handleAIFailure(AIProviderException ex) {
        log.error("AI provider error: {}", ex.getMessage());
        String fallbackResponse = faqService.getBestMatch(ex.getLastUserMessage(), "hindi");
        ChatResponseDTO response = ChatResponseDTO.builder()
                .fullResponse(fallbackResponse)
                .isFallback(true)
                .responseSource("rule_based_fallback")
                .build();
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @ExceptionHandler(AAConsentException.class)
    public ResponseEntity<ApiResponse<Void>> handleAAConsentError(AAConsentException ex) {
        log.error("AA consent error: {}", ex.getMessage());
        return ResponseEntity.status(HttpStatus.FORBIDDEN)
                .body(ApiResponse.error(new ErrorResponse(
                        "AA_CONSENT_REJECTED",
                        "Account Aggregator consent mein dikkat aayi. Dobara koshish karein.",
                        null)));
    }

    @ExceptionHandler(BookingStepException.class)
    public ResponseEntity<ApiResponse<Void>> handleBookingStepError(BookingStepException ex) {
        log.warn("Booking step error: {}", ex.getMessage());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponse.error(new ErrorResponse(
                        "BOOKING_STEP_INVALID",
                        "Booking step mein error hai. Phir se koshish karein.",
                        null)));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponse<Void>> handleValidation(MethodArgumentNotValidException ex) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .map(e -> e.getField() + ": " + e.getDefaultMessage())
                .reduce((a, b) -> a + "; " + b)
                .orElse("Validation failed");
        log.warn("Validation error: {}", message);
        return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                .body(ApiResponse.error(new ErrorResponse("VALIDATION_ERROR", message, null)));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponse<Void>> handleGenericError(Exception ex) {
        log.error("Unexpected error: ", ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponse.error(new ErrorResponse(
                        "INTERNAL_ERROR",
                        "Kuch gadbad ho gayi. Thodi der baad dobara koshish karein.",
                        null)));
    }
}
