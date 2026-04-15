package com.gramindhan.dto;

import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AdminLoginResponseDTO {

    private String accessToken;
    private Long expiresIn;
    private String tokenType;
}
