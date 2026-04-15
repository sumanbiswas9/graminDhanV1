package com.gramindhan.model;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;
import java.util.Map;

@Document(collection = "faq_cache")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class FaqCache {

    @Id
    private String id;

    @Indexed(unique = true)
    private String questionKey;

    @Indexed
    private List<String> keywords;

    private Map<String, String> responses; // language -> response text

    private Integer priority;

    private Boolean isActive;
}
