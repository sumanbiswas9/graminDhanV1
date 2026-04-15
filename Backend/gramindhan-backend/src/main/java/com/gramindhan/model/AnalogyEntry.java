package com.gramindhan.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.Map;

@Document(collection = "analogy_dictionary")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class AnalogyEntry {

    @Id
    private String id;

    @Indexed(unique = true)
    private String term;

    private String termDisplay;

    private Map<String, LanguageAnalogy> translations;

    @Indexed
    private String category; // 'rate', 'time', 'product', 'safety', 'tax'

    private Boolean isActive;
    private Instant createdAt;
    private Instant updatedAt;
    private String updatedBy;

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class LanguageAnalogy {
        private String analogy;
        private String shortForm;
        private String audioText;
    }
}
