package com.gramindhan.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import lombok.*;

import java.time.Instant;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
@JsonInclude(JsonInclude.Include.NON_NULL)
public class ApiResponse<T> {

    private boolean success;
    private T data;
    private Meta meta;
    private ErrorResponse error;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Meta {
        private String requestId;
        private Instant timestamp;
        private String version;
    }

    public static <T> ApiResponse<T> ok(T data) {
        return ApiResponse.<T>builder()
                .success(true)
                .data(data)
                .meta(Meta.builder()
                        .timestamp(Instant.now())
                        .version("v1")
                        .build())
                .build();
    }

    public static <T> ApiResponse<T> error(ErrorResponse errorResponse) {
        return ApiResponse.<T>builder()
                .success(false)
                .error(errorResponse)
                .meta(Meta.builder()
                        .timestamp(Instant.now())
                        .version("v1")
                        .build())
                .build();
    }
}
