package com.gramindhan.service;

import com.gramindhan.dto.ChatRequestDTO;
import com.gramindhan.model.ConversationDocument;
import com.gramindhan.model.ConversationDocument.Turn;
import com.gramindhan.repository.ConversationRepository;
import com.gramindhan.util.SanitisationUtil;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;

import java.time.Duration;
import java.time.Instant;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ChatService {

    private final ConversationRepository conversationRepository;
    private final AnalogyEngineService analogyEngineService;
    private final SanitisationUtil sanitisationUtil;
    private final WebClient.Builder webClientBuilder;
    private final FaqService faqService;
    private final ObjectMapper objectMapper;

    @Value("${ai.primary-provider}")
    private String primaryProvider;

    @Value("${ai.claude.api-key:}")
    private String claudeApiKey;

    @Value("${ai.claude.base-url}")
    private String claudeBaseUrl;

    @Value("${ai.claude.model}")
    private String claudeModel;

    @Value("${ai.claude.max-tokens}")
    private int claudeMaxTokens;

    @Value("${ai.gemini.api-key:}")
    private String geminiApiKey;

    @Value("${ai.gemini.base-url}")
    private String geminiBaseUrl;

    @Value("${ai.gemini.model}")
    private String geminiModel;

    /**
     * Core intent enum for user message classification.
     */
    public enum UserIntent {
        FD_INQUIRY, RATE_INQUIRY, BOOKING_INTENT, SAFETY_CONCERN,
        BANK_COMPARISON, TAX_QUERY, SENIOR_RATE, PREMATURE_EXIT,
        NOMINEE_QUERY, RBI_TIMING, GENERAL_CHAT, UNKNOWN
    }

    /**
     * Stream AI response as Flux of tokens for SSE.
     * Implements the full fallback chain: Claude → Gemini → FAQ
     */
    public Flux<String> streamAIResponse(ChatRequestDTO request) {
        String sanitisedMessage = sanitisationUtil.sanitiseForAI(request.getMessage());
        String language = request.getLanguageCode();
        String sessionId = request.getSessionId();

        // Detect intent
        UserIntent intent = detectIntent(sanitisedMessage);
        log.info("Detected intent: {} for session: {}", intent, sessionId);

        // Build system prompt
        String systemPrompt = buildSystemPrompt(language, sessionId, intent);

        // Get conversation history
        List<Map<String, String>> history = getConversationHistory(sessionId);

        // Save user turn
        saveTurn(sessionId, "user", sanitisedMessage, language, intent.name());

        // Try primary provider, fall back to secondary, then FAQ
        if ("claude".equals(primaryProvider) && claudeApiKey != null && !claudeApiKey.isBlank()) {
            return streamClaudeWithFallback(systemPrompt, history, sanitisedMessage, language);
        } else if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            return streamGeminiWithFallback(systemPrompt, history, sanitisedMessage, language);
        }

        // Rule-based fallback
        return Flux.just(faqService.getBestMatch(sanitisedMessage, language));
    }

    @CircuitBreaker(name = "ai-provider", fallbackMethod = "claudeFallback")
    public Flux<String> streamClaudeWithFallback(String systemPrompt, List<Map<String, String>> history, String userMessage, String language) {
        return streamClaudeResponse(systemPrompt, history, userMessage);
    }

    /**
     * Fallback when Claude circuit breaker is open — try Gemini, then FAQ.
     */
    public Flux<String> claudeFallback(String systemPrompt, List<Map<String, String>> history, String userMessage, String language, Throwable t) {
        log.warn("Claude failed/circuit open, trying Gemini: {}", t.getMessage());
        if (geminiApiKey != null && !geminiApiKey.isBlank()) {
            return streamGeminiWithFallback(systemPrompt, history, userMessage, language);
        }
        return Flux.just(faqService.getBestMatch(userMessage, language));
    }

    @CircuitBreaker(name = "ai-provider", fallbackMethod = "geminiFallback")
    public Flux<String> streamGeminiWithFallback(String systemPrompt, List<Map<String, String>> history, String userMessage, String language) {
        return streamGeminiResponse(systemPrompt, history, userMessage);
    }

    public Flux<String> geminiFallback(String systemPrompt, List<Map<String, String>> history, String userMessage, String language, Throwable t) {
        log.warn("Gemini failed/circuit open, using FAQ fallback: {}", t.getMessage());
        return Flux.just(faqService.getBestMatch(userMessage, language));
    }

    /**
     * Lightweight keyword-based intent classifier.
     */
    public UserIntent detectIntent(String message) {
        if (message == null) return UserIntent.UNKNOWN;
        String lower = message.toLowerCase();

        if (containsAny(lower, "fd kya", "fixed deposit kya", "fd matlab", "kya hota hai fd")) return UserIntent.FD_INQUIRY;
        if (containsAny(lower, "byaaj", "interest", "rate", "kitna milega", "kitna byaaj")) return UserIntent.RATE_INQUIRY;
        if (containsAny(lower, "fd karna", "book", "lagana chahta", "shuru kar", "invest")) return UserIntent.BOOKING_INTENT;
        if (containsAny(lower, "safe", "dub", "guarantee", "dicgc", "surakshit")) return UserIntent.SAFETY_CONCERN;
        if (containsAny(lower, "bank", "comparator", "kaunsa", "sahi bank", "compare")) return UserIntent.BANK_COMPARISON;
        if (containsAny(lower, "tax", "80c", "tds", "income tax")) return UserIntent.TAX_QUERY;
        if (containsAny(lower, "senior", "buzurg", "60 saal", "62 saal", "65 saal", "retire")) return UserIntent.SENIOR_RATE;
        if (containsAny(lower, "pehle nikaal", "premature", "jaldi", "tod", "break")) return UserIntent.PREMATURE_EXIT;
        if (containsAny(lower, "nominee", "naam", "agar kuch ho")) return UserIntent.NOMINEE_QUERY;
        if (containsAny(lower, "rbi", "sahi waqt", "abhi karna", "timing", "rate cycle")) return UserIntent.RBI_TIMING;

        return UserIntent.GENERAL_CHAT;
    }

    private boolean containsAny(String text, String... keywords) {
        for (String keyword : keywords) {
            if (text.contains(keyword)) return true;
        }
        return false;
    }

    private String buildSystemPrompt(String language, String sessionId, UserIntent intent) {
        String analogies = analogyEngineService.getAnalogiesForPrompt(language);

        return """
                You are GraminDhan AI, a warm and helpful financial guide for rural and semi-urban India.
                
                LANGUAGE DIRECTIVE: Respond ONLY in %s. Use simple, everyday words. Never use English financial jargon directly — always explain with analogies first.
                
                TONE: Warm, friendly, like a trusted village elder. Address user respectfully (ji suffix). Use agricultural metaphors.
                
                SAFETY: Always mention DICGC ₹5 lakh per depositor per bank coverage when the user discusses FD safety. Never state coverage above ₹5 lakh. This is per depositor per bank, not per account.
                
                ANALOGY DICTIONARY (use these to explain banking terms):
                %s
                
                CURRENT CONTEXT:
                - Detected Intent: %s
                - Session: %s
                
                RESPONSE FORMAT:
                - Plain text only, NO markdown
                - Maximum 3-4 sentences
                - Always end with a helpful follow-up question or suggestion
                - If the user seems to want to book an FD, guide them to the booking flow
                - NEVER provide specific financial advice — only educational information
                """.formatted(language, analogies, intent.name(), sessionId);
    }

    /**
     * Real streaming from Claude API — uses stream: true with proper SSE parsing.
     */
    private Flux<String> streamClaudeResponse(String systemPrompt, List<Map<String, String>> history, String userMessage) {
        List<Map<String, String>> messages = new ArrayList<>(history);
        messages.add(Map.of("role", "user", "content", "<user_message>" + userMessage + "</user_message>"));

        Map<String, Object> requestBody = new LinkedHashMap<>();
        requestBody.put("model", claudeModel);
        requestBody.put("max_tokens", claudeMaxTokens);
        requestBody.put("stream", true);
        requestBody.put("system", systemPrompt);
        requestBody.put("messages", messages);

        return webClientBuilder.build()
                .post()
                .uri(claudeBaseUrl + "/messages")
                .header("x-api-key", claudeApiKey)
                .header("anthropic-version", "2023-06-01")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody)
                .retrieve()
                .bodyToFlux(String.class)
                .timeout(Duration.ofSeconds(30))
                .filter(line -> line != null && !line.isBlank())
                .mapNotNull(line -> {
                    try {
                        // Anthropic SSE lines are JSON objects
                        JsonNode node = objectMapper.readTree(line);
                        String type = node.has("type") ? node.get("type").asText() : "";
                        if ("content_block_delta".equals(type)) {
                            JsonNode delta = node.get("delta");
                            if (delta != null && delta.has("text")) {
                                return delta.get("text").asText();
                            }
                        }
                    } catch (Exception e) {
                        // Not a JSON line or not a content delta — skip
                    }
                    return null;
                })
                .filter(token -> token != null && !token.isEmpty())
                .onErrorResume(e -> {
                    log.error("Claude streaming error: {}", e.getMessage());
                    return Flux.error(e);
                });
    }

    /**
     * Real streaming from Gemini API — uses streamGenerateContent endpoint.
     */
    private Flux<String> streamGeminiResponse(String systemPrompt, List<Map<String, String>> history, String userMessage) {
        String fullPrompt = systemPrompt + "\n\nConversation History:\n" +
                history.stream()
                        .map(m -> m.get("role") + ": " + m.get("content"))
                        .reduce("", (a, b) -> a + "\n" + b) +
                "\nuser: <user_message>" + userMessage + "</user_message>";

        Map<String, Object> requestBody = Map.of(
                "contents", List.of(Map.of("parts", List.of(Map.of("text", fullPrompt)))),
                "generationConfig", Map.of("maxOutputTokens", 500, "temperature", 0.7)
        );

        return webClientBuilder.build()
                .post()
                .uri(geminiBaseUrl + "/models/" + geminiModel + ":streamGenerateContent?alt=sse")
                .header("x-goog-api-key", geminiApiKey)
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody)
                .retrieve()
                .bodyToFlux(String.class)
                .timeout(Duration.ofSeconds(30))
                .filter(line -> line != null && !line.isBlank())
                .mapNotNull(line -> {
                    try {
                        JsonNode node = objectMapper.readTree(line);
                        JsonNode candidates = node.get("candidates");
                        if (candidates != null && candidates.isArray() && !candidates.isEmpty()) {
                            JsonNode content = candidates.get(0).get("content");
                            if (content != null) {
                                JsonNode parts = content.get("parts");
                                if (parts != null && parts.isArray() && !parts.isEmpty()) {
                                    return parts.get(0).get("text").asText();
                                }
                            }
                        }
                    } catch (Exception e) {
                        // Skip non-parseable lines
                    }
                    return null;
                })
                .filter(token -> token != null && !token.isEmpty())
                .onErrorResume(e -> {
                    log.error("Gemini streaming error: {}", e.getMessage());
                    return Flux.error(e);
                });
    }

    private List<Map<String, String>> getConversationHistory(String sessionId) {
        try {
            Optional<ConversationDocument> doc = conversationRepository.findBySessionId(sessionId);
            if (doc.isPresent()) {
                List<Turn> turns = doc.get().getTurns();
                // Last 10 turns for context window, respecting 50-turn max
                int totalTurns = turns.size();
                if (totalTurns > 50) {
                    turns = turns.subList(totalTurns - 50, totalTurns);
                }
                int start = Math.max(0, turns.size() - 10);
                return turns.subList(start, turns.size()).stream()
                        .map(t -> Map.of("role", t.getRole(), "content", t.getContent()))
                        .toList();
            }
        } catch (Exception e) {
            log.warn("Failed to load conversation history: {}", e.getMessage());
        }
        return new ArrayList<>();
    }

    public void saveTurn(String sessionId, String role, String content, String languageCode, String intent) {
        try {
            ConversationDocument doc = conversationRepository.findBySessionId(sessionId)
                    .orElseGet(() -> ConversationDocument.builder()
                            .sessionId(sessionId)
                            .createdAt(Instant.now())
                            .turns(new ArrayList<>())
                            .totalTurns(0)
                            .build());

            Turn turn = Turn.builder()
                    .turnId(UUID.randomUUID().toString())
                    .role(role)
                    .content(content)
                    .languageCode(languageCode)
                    .timestamp(Instant.now())
                    .intent(intent)
                    .build();

            doc.getTurns().add(turn);
            doc.setTotalTurns(doc.getTurns().size());
            doc.setUpdatedAt(Instant.now());
            doc.setLastTurnAt(Instant.now());
            doc.setLanguageCode(languageCode);

            conversationRepository.save(doc);
        } catch (Exception e) {
            log.error("Failed to save conversation turn: {}", e.getMessage());
        }
    }

    public ConversationDocument getHistory(String sessionId) {
        return conversationRepository.findBySessionId(sessionId).orElse(null);
    }
}
