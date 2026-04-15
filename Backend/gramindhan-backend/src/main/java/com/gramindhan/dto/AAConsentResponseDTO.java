package com.gramindhan.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AAConsentResponseDTO {

    private String consentHandle;
    private String consentRedirectUrl;
    private String expiresAt;
}
