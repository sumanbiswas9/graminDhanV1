package com.gramindhan.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "conversations")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ConversationDocument {

    @Id
    private String id;

    @Indexed(unique = true)
    private String sessionId;

    private Instant createdAt;
    private Instant updatedAt;
    private String languageCode;

    @Builder.Default
    private List<Turn> turns = new ArrayList<>();

    @Builder.Default
    private Integer totalTurns = 0;

    private Instant lastTurnAt;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Turn {
        private String turnId;
        private String role; // "user" or "assistant"
        private String content;
        private String languageCode;
        private Instant timestamp;
        private String intent;
        private String cardTriggered;
        private String audioUrl;
        private Long processingMs;
        private String modelUsed;
    }
}
