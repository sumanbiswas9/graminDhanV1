package com.gramindhan.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.Map;

@Document(collection = "ocr_results")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class OcrResult {

    @Id
    private String id;

    @Indexed
    private String sessionId;

    private String documentType; // "aadhaar", "pan", "unknown"

    private Map<String, String> extractedData; // encrypted fields

    private Double confidence;

    @Indexed(expireAfter = "1h")
    private Instant processedAt;
}
