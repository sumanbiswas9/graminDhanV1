package com.gramindhan.controller;

import com.gramindhan.dto.ApiResponse;
import com.gramindhan.dto.ChatRequestDTO;
import com.gramindhan.model.ConversationDocument;
import com.gramindhan.service.ChatService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.codec.ServerSentEvent;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import reactor.core.publisher.Flux;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/chat")
@RequiredArgsConstructor
@Tag(name = "Chat", description = "AI chat and conversation endpoints")
@Slf4j
public class ChatController {

    private final ChatService chatService;

    @PostMapping(value = "/message", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @Operation(summary = "Submit a message and receive SSE stream response")
    public Flux<ServerSentEvent<String>> streamChatResponse(@Valid @RequestBody ChatRequestDTO request) {
        ChatService.UserIntent intent = chatService.detectIntent(request.getMessage());
        StringBuilder fullResponse = new StringBuilder();

        return Flux.concat(
                // First event: intent detected
                Flux.just(ServerSentEvent.<String>builder()
                        .event("intent_detected")
                        .data("{\"intent\": \"" + intent.name() + "\", \"confidence\": 0.90}")
                        .build()),

                // Card trigger if applicable
                getCardTrigger(intent),

                // Token stream from AI — real tokens now
                chatService.streamAIResponse(request)
                        .doOnNext(fullResponse::append)
                        .map(token -> ServerSentEvent.<String>builder()
                                .event("token")
                                .data("{\"token\": \"" + escapeJson(token) + "\"}")
                                .build()),

                // Done event — includes full response
                Flux.defer(() -> {
                    String turnId = java.util.UUID.randomUUID().toString();
                    String completeText = fullResponse.toString();

                    // Save assistant turn to MongoDB
                    chatService.saveTurn(
                            request.getSessionId(),
                            "assistant",
                            completeText,
                            request.getLanguageCode(),
                            intent.name()
                    );

                    return Flux.just(ServerSentEvent.<String>builder()
                            .event("done")
                            .data("{\"turnId\": \"" + turnId + "\", \"fullResponse\": \"" + escapeJson(completeText) + "\"}")
                            .build());
                })
        ).doOnError(e -> log.error("SSE stream error for session {}: {}", request.getSessionId(), e.getMessage()));
    }

    @PostMapping(value = "/voice", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @Operation(summary = "Submit voice audio for STT transcription and AI response")
    public ResponseEntity<ApiResponse<Map<String, Object>>> handleVoiceMessage(
            @RequestParam("audioFile") MultipartFile audioFile,
            @RequestParam("languageCode") String languageCode,
            @RequestHeader(value = "X-Session-ID", required = false) String sessionId
    ) {
        // For hackathon: return a transcript stub since Bhashini API may not be available
        // In production, this would call BhashiniService.transcribe(audioFile, languageCode)
        log.info("Voice message received: {} bytes, lang={}, session={}",
                audioFile.getSize(), languageCode, sessionId);

        Map<String, Object> result = Map.of(
                "transcript", "",
                "confidence", 0.0,
                "message", "Voice transcription requires Bhashini API key. Please type your message instead.",
                "voiceAvailable", false
        );

        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/history/{sessionId}")
    @Operation(summary = "Retrieve full conversation history")
    public ResponseEntity<ApiResponse<ConversationDocument>> getHistory(
            @PathVariable String sessionId,
            @RequestParam(defaultValue = "50") int limit
    ) {
        ConversationDocument history = chatService.getHistory(sessionId);
        return ResponseEntity.ok(ApiResponse.ok(history));
    }

    @PostMapping("/intent-detect")
    @Operation(summary = "Standalone intent detection")
    public ResponseEntity<ApiResponse<Map<String, Object>>> detectIntent(@RequestBody Map<String, String> body) {
        String message = body.get("message");
        ChatService.UserIntent intent = chatService.detectIntent(message);
        return ResponseEntity.ok(ApiResponse.ok(Map.of(
                "intent", intent.name(),
                "confidence", 0.90
        )));
    }

    private Flux<ServerSentEvent<String>> getCardTrigger(ChatService.UserIntent intent) {
        String cardType = switch (intent) {
            case SAFETY_CONCERN -> "SAFETY_CONCERN";
            case BANK_COMPARISON -> "BANK_COMPARISON";
            case BOOKING_INTENT -> "BOOKING_INTENT";
            case RATE_INQUIRY -> "EARNINGS_DISCUSSED";
            case SENIOR_RATE -> "SENIOR_RATE";
            case TAX_QUERY -> "TAX_QUERY";
            case RBI_TIMING -> "RBI_TIMING";
            default -> null;
        };

        if (cardType != null) {
            return Flux.just(ServerSentEvent.<String>builder()
                    .event("card_trigger")
                    .data("{\"cardType\": \"" + cardType + "\"}")
                    .build());
        }
        return Flux.empty();
    }

    private String escapeJson(String text) {
        if (text == null) return "";
        return text.replace("\\", "\\\\")
                .replace("\"", "\\\"")
                .replace("\n", "\\n")
                .replace("\r", "\\r")
                .replace("\t", "\\t");
    }
}
