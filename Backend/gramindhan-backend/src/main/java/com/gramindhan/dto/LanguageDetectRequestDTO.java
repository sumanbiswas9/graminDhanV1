package com.gramindhan.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class LanguageDetectRequestDTO {

    private Double latitude;
    private Double longitude;
    private String ipAddress;
    private String browserLanguage;
}
