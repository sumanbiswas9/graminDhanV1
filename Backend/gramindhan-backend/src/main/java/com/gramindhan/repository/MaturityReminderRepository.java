package com.gramindhan.repository;

import com.gramindhan.model.MaturityReminder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface MaturityReminderRepository extends JpaRepository<MaturityReminder, UUID> {

    List<MaturityReminder> findByReminderDateAndStatus(LocalDate date, String status);

    List<MaturityReminder> findBySessionId(UUID sessionId);
}
