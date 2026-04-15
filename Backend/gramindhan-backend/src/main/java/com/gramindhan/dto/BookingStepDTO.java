package com.gramindhan.dto;

import lombok.*;

import java.math.BigDecimal;
import java.util.Map;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BookingStepDTO {

    private Integer step;
    private Map<String, Object> data;

    // Step 1 — Amount
    private BigDecimal amount;

    // Step 2 — Duration
    private Integer tenorMonths;

    // Step 3 — Payout
    private String payoutType;

    // Step 4 — KYC
    private Boolean kycConfirmed;

    // Step 5 — Confirmation
    private Boolean whatsappShared;
    private Boolean nomineeReminded;
}
