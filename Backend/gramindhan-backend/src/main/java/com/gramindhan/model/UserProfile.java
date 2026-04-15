package com.gramindhan.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "user_profiles", indexes = {
    @Index(name = "idx_user_profiles_session", columnList = "session_id", unique = true)
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false, unique = true)
    private Session session;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private Instant updatedAt;

    @Column
    private Integer estimatedAge;

    @Column(nullable = false)
    @Builder.Default
    private Boolean isSenior = false;

    @Column(precision = 12, scale = 2)
    private BigDecimal savingsAmount;

    @Column(length = 10)
    private String taxBracket;

    @Column
    @Builder.Default
    private Boolean loanConcern = false;

    @Column(length = 20)
    private String preferredPayout;
}
