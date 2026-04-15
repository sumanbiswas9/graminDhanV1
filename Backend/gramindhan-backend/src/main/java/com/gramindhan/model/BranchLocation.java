package com.gramindhan.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "branch_locations", indexes = {
    @Index(name = "idx_branches_city", columnList = "city"),
    @Index(name = "idx_branches_bank_city", columnList = "bank_id, city")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BranchLocation {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bank_id", nullable = false)
    private Bank bank;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(nullable = false, length = 100)
    private String state;

    @Column(name = "branch_name", nullable = false, length = 200)
    private String branchName;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(name = "pin_code", columnDefinition = "CHAR(6)")
    private String pinCode;

    @Column(precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(precision = 9, scale = 6)
    private BigDecimal longitude;

    @Column(length = 15)
    private String phone;

    @Column(name = "has_senior_counter")
    @Builder.Default
    private Boolean hasSeniorCounter = false;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;
}
