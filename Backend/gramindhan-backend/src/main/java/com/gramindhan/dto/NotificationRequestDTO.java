package com.gramindhan.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.util.List;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class NotificationRequestDTO {

    @NotBlank(message = "sessionId is required")
    private String sessionId;

    @NotBlank(message = "bookingId is required")
    private String bookingId;

    @NotBlank(message = "reminderDate is required")
    private String reminderDate;

    @NotNull(message = "channels is required")
    private List<String> channels;

    @NotBlank(message = "languageCode is required")
    private String languageCode;

    private String phone;
}
