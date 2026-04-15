package com.gramindhan.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "sessions", indexes = {
    @Index(name = "idx_sessions_expires_at", columnList = "expiresAt"),
    @Index(name = "idx_sessions_status", columnList = "status")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Session {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    @Column(nullable = false)
    private Instant expiresAt;

    @UpdateTimestamp
    @Column(nullable = false)
    private Instant lastActiveAt;

    @Column(nullable = false, length = 20)
    private String detectedLang;

    @Column(nullable = false, length = 20)
    private String langSource;

    @Column(length = 100)
    private String detectedCity;

    @Column(length = 100)
    private String detectedState;

    @Column(length = 45)
    private String clientIp;

    @Column(nullable = false)
    @Builder.Default
    private Integer turnCount = 0;

    @Column(nullable = false)
    @Builder.Default
    private Boolean isSenior = false;

    @Column(nullable = false)
    @Builder.Default
    private Boolean niraksharMode = false;

    @Column(nullable = false)
    @Builder.Default
    private Boolean aaConsent = false;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "active";

    @OneToOne(mappedBy = "session", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private UserProfile userProfile;
}
