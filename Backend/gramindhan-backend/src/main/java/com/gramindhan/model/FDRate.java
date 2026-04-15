package com.gramindhan.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "fd_rates", indexes = {
    @Index(name = "idx_fd_rates_bank", columnList = "bank_id"),
    @Index(name = "idx_fd_rates_current", columnList = "isCurrent, tenorMonths")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FDRate {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bank_id", nullable = false)
    private Bank bank;

    @Column(name = "tenor_months", nullable = false)
    private Integer tenorMonths;

    @Column(name = "rate_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal ratePercent;

    @Column(name = "senior_rate_percent", nullable = false, precision = 5, scale = 2)
    private BigDecimal seniorRatePercent;

    @Column(name = "min_amount", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal minAmount = new BigDecimal("1000");

    @Column(name = "max_amount", precision = 12, scale = 2)
    private BigDecimal maxAmount;

    @Column(name = "payout_options")
    @Builder.Default
    private String payoutOptions = "monthly,quarterly,at_maturity";

    @Column(name = "is_tax_saver", nullable = false)
    @Builder.Default
    private Boolean isTaxSaver = false;

    @Column(name = "effective_from", nullable = false)
    private LocalDate effectiveFrom;

    @Column(name = "effective_to")
    private LocalDate effectiveTo;

    @Column(name = "is_current", nullable = false)
    @Builder.Default
    private Boolean isCurrent = true;

    @Column(name = "last_updated_by", length = 100)
    private String lastUpdatedBy;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private Instant updatedAt;

    public List<String> getPayoutOptionsList() {
        if (payoutOptions == null) return List.of();
        return List.of(payoutOptions.split(","));
    }
}
