package com.gramindhan.dto;

import lombok.*;

import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class SessionUpdateRequestDTO {

    private String languageOverride;
    private UserProfileUpdate userProfile;
    private Map<String, Boolean> featureFlags;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class UserProfileUpdate {
        private Boolean isSeniorCitizen;
        private Integer estimatedAge;
        private Double savingsAmount;
    }
}
