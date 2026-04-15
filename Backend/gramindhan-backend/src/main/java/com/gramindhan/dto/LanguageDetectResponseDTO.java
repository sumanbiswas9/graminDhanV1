package com.gramindhan.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LanguageDetectResponseDTO {

    private String detectedLanguage;
    private String languageCode;
    private String detectionSource;
    private String city;
    private String state;
    private Double confidence;
    private String fallbackLanguage;
}
