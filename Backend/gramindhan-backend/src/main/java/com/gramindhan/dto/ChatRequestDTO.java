package com.gramindhan.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ChatRequestDTO {

    @NotBlank(message = "sessionId is required")
    private String sessionId;

    @NotBlank(message = "message is required")
    private String message;

    @Builder.Default
    private String messageType = "text"; // "text" or "voice_transcript"

    @NotBlank(message = "languageCode is required")
    private String languageCode;

    private String clientTimestamp;
}
