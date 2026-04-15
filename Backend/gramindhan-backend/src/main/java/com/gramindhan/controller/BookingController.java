package com.gramindhan.controller;

import com.gramindhan.dto.*;
import com.gramindhan.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/booking")
@RequiredArgsConstructor
@Tag(name = "Booking", description = "FD booking flow endpoints")
public class BookingController {

    private final BookingService bookingService;

    @PostMapping("/start")
    @Operation(summary = "Initialize booking state machine")
    public ResponseEntity<ApiResponse<Map<String, Object>>> startBooking(
            @Valid @RequestBody BookingRequestDTO request
    ) {
        Map<String, Object> result = bookingService.startBooking(
                UUID.fromString(request.getSessionId()), request.getBankId());
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(result));
    }

    @PutMapping("/{bookingId}/step")
    @Operation(summary = "Submit data for current booking step")
    public ResponseEntity<ApiResponse<Map<String, Object>>> advanceStep(
            @PathVariable String bookingId,
            @RequestBody BookingStepDTO stepDTO
    ) {
        Map<String, Object> result = bookingService.advanceStep(UUID.fromString(bookingId), stepDTO);
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @GetMapping("/{bookingId}/status")
    @Operation(summary = "Get current booking state")
    public ResponseEntity<ApiResponse<Map<String, Object>>> getStatus(@PathVariable String bookingId) {
        Map<String, Object> status = bookingService.getBookingStatus(UUID.fromString(bookingId));
        return ResponseEntity.ok(ApiResponse.ok(status));
    }

    @PostMapping("/{bookingId}/confirm")
    @Operation(summary = "Finalize booking")
    public ResponseEntity<ApiResponse<Map<String, Object>>> confirmBooking(@PathVariable String bookingId) {
        Map<String, Object> result = bookingService.confirmBooking(UUID.fromString(bookingId));
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @PostMapping("/{bookingId}/abandon")
    @Operation(summary = "Mark booking as abandoned")
    public ResponseEntity<ApiResponse<Map<String, String>>> abandonBooking(
            @PathVariable String bookingId,
            @RequestBody Map<String, Object> body
    ) {
        Integer step = (Integer) body.get("abandonedAtStep");
        String reason = (String) body.get("reason");
        bookingService.abandonBooking(UUID.fromString(bookingId), step, reason);
        return ResponseEntity.ok(ApiResponse.ok(Map.of("status", "abandoned")));
    }
}
