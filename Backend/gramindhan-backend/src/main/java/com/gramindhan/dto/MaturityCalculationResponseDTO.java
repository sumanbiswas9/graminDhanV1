package com.gramindhan.dto;

import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MaturityCalculationResponseDTO {

    private BigDecimal principal;
    private BigDecimal ratePercent;
    private BigDecimal effectiveRate;
    private Integer tenorMonths;
    private BigDecimal maturityAmount;
    private BigDecimal interestEarned;
    private Integer tdsRate;
    private BigDecimal tdsAmount;
    private BigDecimal netMaturityAmount;
    private LocalDate maturityDate;
    private Map<String, Object> localEquivalents;
    private Boolean seniorCitizenBonusApplied;
}
