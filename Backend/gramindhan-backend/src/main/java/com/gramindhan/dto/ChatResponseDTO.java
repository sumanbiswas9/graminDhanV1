package com.gramindhan.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ChatResponseDTO {

    private String fullResponse;
    private boolean isFallback;
    private String responseSource; // "claude", "gemini", "rule_based_fallback"
    private String intent;
    private Double intentConfidence;
    private String cardTrigger;
    private String audioUrl;
    private String turnId;
}
