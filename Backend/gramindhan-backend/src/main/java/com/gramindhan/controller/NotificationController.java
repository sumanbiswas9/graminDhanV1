package com.gramindhan.controller;

import com.gramindhan.dto.ApiResponse;
import com.gramindhan.dto.NotificationRequestDTO;
import com.gramindhan.model.MaturityReminder;
import com.gramindhan.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "Notification and reminder endpoints")
public class NotificationController {

    private final NotificationService notificationService;

    @PostMapping("/reminder")
    @Operation(summary = "Schedule FD maturity reminder")
    public ResponseEntity<ApiResponse<Map<String, String>>> scheduleReminder(
            @Valid @RequestBody NotificationRequestDTO request
    ) {
        MaturityReminder reminder = notificationService.scheduleReminder(
                UUID.fromString(request.getSessionId()),
                UUID.fromString(request.getBookingId()),
                LocalDate.parse(request.getReminderDate()),
                request.getChannels(),
                request.getLanguageCode(),
                request.getPhone()
        );

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(Map.of(
                        "reminderId", reminder.getId().toString(),
                        "status", "scheduled"
                )));
    }
}
