package com.gramindhan.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "bookings", indexes = {
    @Index(name = "idx_bookings_session", columnList = "session_id"),
    @Index(name = "idx_bookings_status", columnList = "status"),
    @Index(name = "idx_bookings_created", columnList = "createdAt")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Booking {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Version
    private Long version;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private Session session;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bank_id", nullable = false)
    private Bank bank;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "initiated";

    @Column(precision = 12, scale = 2)
    private BigDecimal amount;

    @Column(name = "tenor_months")
    private Integer tenorMonths;

    @Column(name = "rate_percent", precision = 5, scale = 2)
    private BigDecimal ratePercent;

    @Column(name = "payout_type", length = 20)
    private String payoutType;

    @Column(name = "maturity_amount", precision = 12, scale = 2)
    private BigDecimal maturityAmount;

    @Column(name = "maturity_date")
    private LocalDate maturityDate;

    @Column(name = "kyc_confirmed")
    @Builder.Default
    private Boolean kycConfirmed = false;

    @Column(name = "nominee_reminded")
    @Builder.Default
    private Boolean nomineeReminded = false;

    @Column(name = "whatsapp_shared")
    @Builder.Default
    private Boolean whatsappShared = false;

    @Column(name = "abandoned_at_step")
    private Integer abandonedAtStep;

    @Column(name = "abandon_reason", length = 100)
    private String abandonReason;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "confirmed_at")
    private Instant confirmedAt;

    @Column(name = "abandoned_at")
    private Instant abandonedAt;
}
