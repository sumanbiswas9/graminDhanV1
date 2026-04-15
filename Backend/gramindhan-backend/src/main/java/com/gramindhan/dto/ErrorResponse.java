package com.gramindhan.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;

import java.time.Instant;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ErrorResponse {

    private String code;
    private String message;
    private String technicalDetail;
    private Instant timestamp;

    public ErrorResponse(String code, String message, String technicalDetail) {
        this.code = code;
        this.message = message;
        this.technicalDetail = technicalDetail;
        this.timestamp = Instant.now();
    }
}
