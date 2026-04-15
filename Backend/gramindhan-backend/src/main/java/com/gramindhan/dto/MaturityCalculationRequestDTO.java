package com.gramindhan.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.math.BigDecimal;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MaturityCalculationRequestDTO {

    @NotNull(message = "principal is required")
    @Positive(message = "principal must be positive")
    private BigDecimal principal;

    @NotNull(message = "ratePercent is required")
    @Positive(message = "ratePercent must be positive")
    private BigDecimal ratePercent;

    @NotNull(message = "tenorMonths is required")
    @Positive(message = "tenorMonths must be positive")
    private Integer tenorMonths;

    @Builder.Default
    private String payoutType = "at_maturity"; // monthly, quarterly, at_maturity

    @Builder.Default
    private Boolean isSeniorCitizen = false;

    @Builder.Default
    private Boolean applyTDS = true;

    @Builder.Default
    private Boolean panProvided = true;
}
