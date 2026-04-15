package com.gramindhan.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "maturity_reminders", indexes = {
    @Index(name = "idx_reminders_date", columnList = "reminderDate")
})
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class MaturityReminder {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id", nullable = false)
    private Booking booking;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "session_id", nullable = false)
    private Session session;

    @Column(name = "reminder_date", nullable = false)
    private LocalDate reminderDate;

    @Column(nullable = false)
    private String channels;

    @Column(name = "phone_masked", length = 20)
    private String phoneMasked;

    @Column(name = "language_code", nullable = false, length = 20)
    private String languageCode;

    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "scheduled";

    @Column(name = "sent_at")
    private Instant sentAt;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private Instant createdAt;
}
