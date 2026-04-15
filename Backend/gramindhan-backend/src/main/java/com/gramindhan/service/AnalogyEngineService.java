package com.gramindhan.service;

import com.gramindhan.model.AnalogyEntry;
import com.gramindhan.repository.AnalogyRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AnalogyEngineService {

    private final AnalogyRepository analogyRepository;

    /**
     * Get all analogies for a given language for AI prompt injection.
     */
    public String getAnalogiesForPrompt(String languageCode) {
        try {
            List<AnalogyEntry> entries = analogyRepository.findByIsActiveTrue();
            if (entries.isEmpty()) return getHardcodedAnalogies(languageCode);

            return entries.stream()
                    .filter(e -> e.getTranslations() != null && e.getTranslations().containsKey(languageCode))
                    .map(e -> {
                        AnalogyEntry.LanguageAnalogy la = e.getTranslations().get(languageCode);
                        return e.getTermDisplay() + " = " + la.getAnalogy();
                    })
                    .collect(Collectors.joining("\n"));
        } catch (Exception e) {
            log.warn("Failed to load analogies from DB, using hardcoded: {}", e.getMessage());
            return getHardcodedAnalogies(languageCode);
        }
    }

    /**
     * Get analogy for a specific term in the given language.
     */
    public String getAnalogy(String term, String languageCode) {
        try {
            Optional<AnalogyEntry> entry = analogyRepository.findByTerm(term);
            if (entry.isPresent() && entry.get().getTranslations() != null) {
                AnalogyEntry.LanguageAnalogy la = entry.get().getTranslations().get(languageCode);
                if (la != null) return la.getAnalogy();
            }
        } catch (Exception e) {
            log.warn("Analogy lookup failed for {}: {}", term, e.getMessage());
        }
        return null;
    }

    private String getHardcodedAnalogies(String languageCode) {
        if ("bhojpuri".equals(languageCode)) {
            return """
                Interest Rate = ₹100 lagaavo, saal bhar mein ₹8.50 alag milega — jaise khet mein beej se fasal
                Tenor = Ek harvest season — 12 mahine baad pura paisa wapas + faida
                Fixed Deposit = Ek taala laga tijori — seedha badhta rahe
                DICGC Insurance = Sarkar ki guarantee — ₹5 lakh tak seedha sarkar degi
                Senior Citizen Rate = Buzurgon ke liye special — thoda aur zyada milega
                Premature Withdrawal = Kacha fasal kaatna — thoda nuksaan hoga
                Nomination = Ghar walon ke liye naam — kuch ho jaye toh seedha unhe milega
                """;
        }
        // Default Hindi
        return """
                Interest Rate = ₹100 lagao, saal mein ₹8.50 alag milega — jaise khet mein beej se fasal
                Tenor = Ek harvest season — 12 mahine baad pura paisa wapas + faida
                Fixed Deposit = Ek taala laga tijori — seedha badhta rahe
                DICGC Insurance = Sarkar ki guarantee — ₹5 lakh tak seedha sarkar degi
                Senior Citizen Rate = Buzurgon ke liye special — thoda aur zyada milega
                Premature Withdrawal = Kacha fasal kaatna — thoda nuksaan
                Nomination = Apne ghar wale ka naam — kuch ho jaye toh seedha unhe milega
                """;
    }
}
