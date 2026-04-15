package com.gramindhan.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FDRateResponseDTO {

    private String bankId;
    private String bankName;
    private Integer tenor;
    private BigDecimal ratePercent;
    private BigDecimal seniorCitizenRatePercent;
    private BigDecimal minAmount;
    private BigDecimal maxAmount;
    private Boolean hasBranchInCity;
    private Integer branchCount;
    private String bestForTag;
    private String lastUpdated;
    private List<String> payoutOptions;
    private Boolean isTaxSaver;
}
