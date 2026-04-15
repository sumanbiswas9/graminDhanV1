package com.gramindhan.service;

import com.gramindhan.exception.BookingStepException;
import com.gramindhan.model.Bank;
import com.gramindhan.model.Booking;
import com.gramindhan.model.BranchLocation;
import com.gramindhan.model.Session;
import com.gramindhan.dto.BookingStepDTO;
import com.gramindhan.exception.SessionNotFoundException;
import com.gramindhan.repository.*;
import com.gramindhan.util.MaturityCalculator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class BookingService {

    private final BookingRepository bookingRepository;
    private final SessionRepository sessionRepository;
    private final BankRepository bankRepository;
    private final FDRateRepository fdRateRepository;
    private final BranchLocationRepository branchLocationRepository;
    private final MaturityCalculator maturityCalculator;

    private static final List<String> VALID_STEPS = List.of(
            "initiated", "step_1", "step_2", "step_3", "step_4", "confirmed"
    );

    @Transactional
    public Map<String, Object> startBooking(UUID sessionId, String bankId) {
        Session session = sessionRepository.findById(sessionId)
                .orElseThrow(() -> new SessionNotFoundException("Session not found: " + sessionId));

        Bank bank = bankRepository.findById(bankId)
                .orElseThrow(() -> new BookingStepException("Bank not found: " + bankId));

        Booking booking = Booking.builder()
                .session(session)
                .bank(bank)
                .status("initiated")
                .build();
        booking = bookingRepository.save(booking);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("bookingId", booking.getId().toString());
        response.put("sessionId", sessionId.toString());
        response.put("currentStep", 1);
        response.put("bankDetails", Map.of("bankId", bankId, "bankName", bank.getName()));
        response.put("nextStepPrompt", "Aap kitna paisa lagana chahte ho?");
        return response;
    }

    @Transactional
    public Map<String, Object> advanceStep(UUID bookingId, BookingStepDTO stepDTO) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingStepException("Booking not found: " + bookingId));

        int step = stepDTO.getStep();

        // Validate step sequence — user must complete previous steps first
        String expectedStatus = switch (step) {
            case 1 -> "initiated";
            case 2 -> "step_1";
            case 3 -> "step_2";
            case 4 -> "step_3";
            default -> throw new BookingStepException("Invalid step: " + step);
        };
        if (!expectedStatus.equals(booking.getStatus())) {
            throw new BookingStepException(
                    "Please complete the previous step first. Current status: " + booking.getStatus());
        }

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("bookingId", bookingId.toString());

        switch (step) {
            case 1 -> {
                BigDecimal amount = stepDTO.getAmount();
                if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
                    throw new BookingStepException("Amount is required and must be positive");
                }
                booking.setAmount(amount);
                booking.setStatus("step_1");

                // Fetch current rate for maturity preview
                var rate = fdRateRepository.findCurrentRate(booking.getBank().getId(), 12);
                BigDecimal previewRate = rate != null ? rate.getRatePercent() : new BigDecimal("7.50");
                var calcResult = maturityCalculator.calculate(amount, previewRate, 12, "at_maturity", false, false, true);

                response.put("completedStep", 1);
                response.put("currentStep", 2);
                response.put("collectedData", Map.of("amount", amount, "maturityPreview", calcResult.getMaturityAmount()));
                response.put("nextStepPrompt", "Kitne time ke liye lagana hai?");
            }
            case 2 -> {
                Integer tenor = stepDTO.getTenorMonths();
                if (tenor == null || !List.of(3, 6, 12, 18, 24, 36, 60).contains(tenor)) {
                    throw new BookingStepException("Valid tenor required: 3, 6, 12, 18, 24, 36, or 60 months");
                }
                booking.setTenorMonths(tenor);
                booking.setStatus("step_2");

                // Get rate for selected tenor
                var rate = fdRateRepository.findCurrentRate(booking.getBank().getId(), tenor);
                if (rate != null) {
                    booking.setRatePercent(rate.getRatePercent());
                }

                response.put("completedStep", 2);
                response.put("currentStep", 3);
                response.put("collectedData", Map.of("tenorMonths", tenor, "ratePercent", booking.getRatePercent()));
                response.put("nextStepPrompt", "Byaaj kab chahiye?");
            }
            case 3 -> {
                String payoutType = stepDTO.getPayoutType();
                if (payoutType == null || !List.of("monthly", "quarterly", "at_maturity").contains(payoutType)) {
                    throw new BookingStepException("Valid payout type required: monthly, quarterly, or at_maturity");
                }
                booking.setPayoutType(payoutType);
                booking.setStatus("step_3");

                // Calculate maturity
                var calcResult = maturityCalculator.calculate(
                        booking.getAmount(), booking.getRatePercent(), booking.getTenorMonths(),
                        payoutType, false, true, true);
                booking.setMaturityAmount(calcResult.getMaturityAmount());
                booking.setMaturityDate(calcResult.getMaturityDate());

                response.put("completedStep", 3);
                response.put("currentStep", 4);
                response.put("collectedData", Map.of(
                        "payoutType", payoutType,
                        "maturityAmount", calcResult.getMaturityAmount(),
                        "maturityDate", calcResult.getMaturityDate().toString()
                ));
                response.put("nextStepPrompt", "KYC documents ready hain?");
            }
            case 4 -> {
                booking.setKycConfirmed(stepDTO.getKycConfirmed() != null && stepDTO.getKycConfirmed());
                booking.setStatus("step_4");

                response.put("completedStep", 4);
                response.put("currentStep", 5);
                response.put("collectedData", Map.of("kycConfirmed", booking.getKycConfirmed()));
                response.put("nextStepPrompt", "Booking confirm karein!");
            }
            default -> throw new BookingStepException("Invalid step: " + step);
        }

        response.put("validationErrors", List.of());
        bookingRepository.save(booking);
        return response;
    }

    @Transactional
    public Map<String, Object> confirmBooking(UUID bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingStepException("Booking not found: " + bookingId));

        // Validate all steps are completed before confirmation
        if (!"step_4".equals(booking.getStatus())) {
            throw new BookingStepException(
                    "All booking steps must be completed before confirmation. Current status: " + booking.getStatus());
        }

        booking.setStatus("confirmed");
        booking.setConfirmedAt(Instant.now());
        bookingRepository.save(booking);

        // Get nearest branch
        String city = booking.getSession().getDetectedCity();
        Map<String, Object> nearestBranch = new LinkedHashMap<>();
        if (city != null) {
            List<BranchLocation> branches = branchLocationRepository
                    .findByBankIdAndCityIgnoreCaseAndIsActiveTrue(booking.getBank().getId(), city);
            if (!branches.isEmpty()) {
                BranchLocation branch = branches.get(0);
                nearestBranch.put("name", branch.getBranchName());
                nearestBranch.put("address", branch.getAddress());
                nearestBranch.put("mapsLink", "https://maps.google.com/?q=" + branch.getBranchName().replace(" ", "+"));
            }
        }

        // Build WhatsApp share text
        String shareText = String.format(
                "Maine %s mein ₹%s lagaye — %d mahine mein ₹%s milenge! 🌾",
                booking.getBank().getName(),
                booking.getAmount().toPlainString(),
                booking.getTenorMonths(),
                booking.getMaturityAmount().toPlainString()
        );

        Map<String, Object> summary = new LinkedHashMap<>();
        summary.put("bank", booking.getBank().getName());
        summary.put("amount", booking.getAmount());
        summary.put("tenor", booking.getTenorMonths() + " months");
        summary.put("rate", booking.getRatePercent() + "% p.a.");
        summary.put("maturityDate", booking.getMaturityDate().toString());
        summary.put("maturityAmount", booking.getMaturityAmount());
        summary.put("nearestBranch", nearestBranch);

        Map<String, Object> response = new LinkedHashMap<>();
        response.put("bookingId", bookingId.toString());
        response.put("status", "confirmed");
        response.put("summary", summary);
        response.put("whatsappShareText", shareText);
        response.put("maturityReminderScheduled", false);
        return response;
    }

    @Transactional
    public void abandonBooking(UUID bookingId, Integer abandonedAtStep, String reason) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingStepException("Booking not found: " + bookingId));

        booking.setStatus("abandoned");
        booking.setAbandonedAtStep(abandonedAtStep);
        booking.setAbandonReason(reason);
        booking.setAbandonedAt(Instant.now());
        bookingRepository.save(booking);
    }

    public Map<String, Object> getBookingStatus(UUID bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new BookingStepException("Booking not found: " + bookingId));

        Map<String, Object> status = new LinkedHashMap<>();
        status.put("bookingId", bookingId.toString());
        status.put("status", booking.getStatus());
        status.put("bankId", booking.getBank().getId());
        status.put("amount", booking.getAmount());
        status.put("tenorMonths", booking.getTenorMonths());
        status.put("payoutType", booking.getPayoutType());
        status.put("maturityAmount", booking.getMaturityAmount());
        return status;
    }
}
