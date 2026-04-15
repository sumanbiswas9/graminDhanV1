package com.gramindhan.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.util.List;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AAConsentRequestDTO {

    @NotBlank(message = "sessionId is required")
    private String sessionId;

    @Builder.Default
    private String consentPurpose = "idle_money_detection";

    @Builder.Default
    private Integer consentDurationDays = 180;

    @Builder.Default
    private List<String> fiTypes = List.of("DEPOSIT");

    @Builder.Default
    private String fetchType = "PERIODIC";

    private Map<String, Object> frequency;
}
