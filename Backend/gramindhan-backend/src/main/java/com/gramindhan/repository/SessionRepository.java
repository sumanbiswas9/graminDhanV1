package com.gramindhan.repository;

import com.gramindhan.model.Session;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Repository
public interface SessionRepository extends JpaRepository<Session, UUID> {

    List<Session> findByStatus(String status);

    boolean existsByIdAndExpiresAtAfter(UUID id, Instant now);

    @Query("SELECT COUNT(s) FROM Session s WHERE s.status = 'active'")
    long countActiveSessions();

    @Query("SELECT s FROM Session s WHERE s.expiresAt < :now AND s.status = 'active'")
    List<Session> findExpiredSessions(Instant now);

    @Modifying
    @Query("UPDATE Session s SET s.status = 'expired', s.clientIp = null WHERE s.expiresAt < :now AND s.status = 'active'")
    int expireAndAnonymiseSessions(Instant now);

    @Query("SELECT s.detectedLang, s.langSource, COUNT(s) FROM Session s GROUP BY s.detectedLang, s.langSource")
    List<Object[]> getLanguageDistribution();
}
