package com.gramindhan.dto;

import lombok.*;

import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AAInsightResponseDTO {

    private Boolean idleMoneyDetected;
    private List<IdleMoneyInsight> insights;
    private String dataFetchedAt;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class IdleMoneyInsight {
        private Double estimatedIdleAmount;
        private Integer daysSinceSignificantActivity;
        private String nudgeMessage;
    }
}
