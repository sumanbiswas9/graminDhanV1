package com.gramindhan.dto;

import lombok.*;

import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SessionInitResponseDTO {

    private String sessionId;
    private String detectedLanguage;
    private String languageSource;
    private String detectedCity;
    private String detectedState;
    private String expiresAt;
    private Map<String, Boolean> featureFlags;
}
