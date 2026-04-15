package com.gramindhan.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "banks")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Bank {

    @Id
    @Column(length = 50)
    private String id;

    @Column(nullable = false, length = 200)
    private String name;

    @Column(name = "short_name", nullable = false, length = 50)
    private String shortName;

    @Column(name = "bank_type", nullable = false, length = 30)
    private String bankType;

    @Column(name = "dicgc_covered", nullable = false)
    @Builder.Default
    private Boolean dicgcCovered = true;

    @Column(name = "min_deposit", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal minDeposit = new BigDecimal("1000");

    @Column(name = "logo_url", length = 500)
    private String logoUrl;

    @Column(name = "app_url", length = 500)
    private String appUrl;

    @Column(name = "website_url", length = 500)
    private String websiteUrl;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private Instant updatedAt;
}
