package com.gramindhan.service;

import com.gramindhan.model.Booking;
import com.gramindhan.model.MaturityReminder;
import com.gramindhan.model.Session;
import com.gramindhan.repository.BookingRepository;
import com.gramindhan.repository.MaturityReminderRepository;
import com.gramindhan.repository.SessionRepository;
import com.gramindhan.util.SanitisationUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final MaturityReminderRepository reminderRepository;
    private final BookingRepository bookingRepository;
    private final SessionRepository sessionRepository;
    private final SanitisationUtil sanitisationUtil;

    public MaturityReminder scheduleReminder(
            UUID sessionId, UUID bookingId,
            LocalDate reminderDate, List<String> channels,
            String languageCode, String phone
    ) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new RuntimeException("Session not found"));
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        MaturityReminder reminder = MaturityReminder.builder()
                .session(session)
                .booking(booking)
                .reminderDate(reminderDate)
                .channels(String.join(",", channels))
                .phoneMasked(phone != null ? sanitisationUtil.maskPhone(phone) : null)
                .languageCode(languageCode)
                .status("scheduled")
                .build();

        return reminderRepository.save(reminder);
    }

    /**
     * Scheduled job to check and send maturity reminders (runs daily at 8 AM).
     */
    @Scheduled(cron = "0 0 8 * * *")
    public void processReminders() {
        LocalDate today = LocalDate.now();
        LocalDate tomorrow = today.plusDays(1);

        List<MaturityReminder> reminders = reminderRepository.findByReminderDateAndStatus(tomorrow, "scheduled");
        log.info("Processing {} maturity reminders for {}", reminders.size(), tomorrow);

        for (MaturityReminder reminder : reminders) {
            try {
                // In production, this would send push notifications and WhatsApp messages
                // For hackathon, just log it
                log.info("Reminder for booking {} - maturity on {} in language {}",
                        reminder.getBooking().getId(),
                        reminder.getReminderDate(),
                        reminder.getLanguageCode());

                reminder.setStatus("sent");
                reminder.setSentAt(java.time.Instant.now());
                reminderRepository.save(reminder);
            } catch (Exception e) {
                log.error("Failed to process reminder {}: {}", reminder.getId(), e.getMessage());
                reminder.setStatus("failed");
                reminderRepository.save(reminder);
            }
        }
    }
}
