package com.gramindhan.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BookingRequestDTO {

    @NotBlank(message = "sessionId is required")
    private String sessionId;

    @NotBlank(message = "bankId is required")
    private String bankId;
}
