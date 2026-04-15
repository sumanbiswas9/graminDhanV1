package com.gramindhan.service;

import com.gramindhan.model.FaqCache;
import com.gramindhan.repository.FaqCacheRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class FaqService {

    private final FaqCacheRepository faqCacheRepository;

    // Hardcoded fallback FAQs if MongoDB is empty
    private static final Map<String, Map<String, String>> FALLBACK_FAQS = Map.of(
            "what_is_fd", Map.of(
                    "hindi", "Fixed Deposit ek taala lagi tijori jaisi hai. Aap apna paisa bank mein rakhte ho, bank usse seedha badhata hai aur wapas karte hai fayde ke saath.",
                    "bhojpuri", "FD matlab ek taala laga tijori — aap paisa rakhiha, bank seedha badhaayi aur wapas kari faida ke saath.",
                    "english", "A Fixed Deposit is like a locked safe. You deposit money for a fixed period and earn guaranteed interest."
            ),
            "is_money_safe", Map.of(
                    "hindi", "Haan bilkul! DICGC ke tahat aapka ₹5 lakh tak ka paisa sarkar ki guarantee mein hai. Har bank mein, har depositor ke liye.",
                    "bhojpuri", "Haan! Sarkar ki guarantee baay — ₹5 lakh tak DICGC se cover baay. Chinta mat karin.",
                    "english", "Yes! Your deposits up to ₹5 lakh per bank are insured by DICGC, a government body."
            ),
            "how_much_interest", Map.of(
                    "hindi", "Abhi sabse zyada rate Suryoday SFB deta hai — 8.50% saal ka, 12 mahine ke liye. Senior citizen ko 9% milega.",
                    "bhojpuri", "Suryoday bank sabse jaada deta hai — 8.50% saal bhar ke liye. Buzurg logon ke liye 9% milat ba.",
                    "english", "Suryoday SFB currently offers the highest rate at 8.50% p.a. for 12 months. Senior citizens get 9%."
            ),
            "what_is_tds", Map.of(
                    "hindi", "Agar aapka byaaj ₹40,000 saal se zyada hai toh bank TDS kaatega. PAN denge toh 10%, nahi denge toh 20%.",
                    "bhojpuri", "₹40,000 se jaada byaaj pe bank TDS kaati. PAN rahee toh 10%, naikhe toh 20%.",
                    "english", "TDS of 10% is deducted if interest exceeds ₹40,000/year (₹50,000 for seniors). Without PAN, it's 20%."
            ),
            "what_is_nomination", Map.of(
                    "hindi", "Nominee ka matlab — agar kuch ho jaye toh aapka paisa seedha unke paas jayega. Apne ghar wale ka naam daal dein.",
                    "bhojpuri", "Nominee matlab ghar walon ke liye — kuch ho jaye toh paisa seedha unke paas jaai.",
                    "english", "A nominee is the person who receives your FD amount in case of an emergency. Always add one."
            )
    );

    public String getBestMatch(String userMessage, String languageCode) {
        if (userMessage == null || userMessage.isBlank()) {
            return getDefaultResponse(languageCode);
        }

        String lowerMessage = userMessage.toLowerCase();

        // Try DB first
        try {
            List<FaqCache> allFaqs = faqCacheRepository.findByIsActiveTrueOrderByPriorityAsc();
            for (FaqCache faq : allFaqs) {
                if (faq.getKeywords() != null) {
                    for (String keyword : faq.getKeywords()) {
                        if (lowerMessage.contains(keyword.toLowerCase())) {
                            String response = faq.getResponses().get(languageCode);
                            if (response != null) return response;
                            response = faq.getResponses().get("hindi");
                            if (response != null) return response;
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.warn("FAQ DB lookup failed, using hardcoded fallback: {}", e.getMessage());
        }

        // Keyword matching against hardcoded FAQs
        if (lowerMessage.contains("fd") || lowerMessage.contains("fixed deposit") || lowerMessage.contains("kya hai") || lowerMessage.contains("matlab")) {
            return getResponse("what_is_fd", languageCode);
        }
        if (lowerMessage.contains("safe") || lowerMessage.contains("dub") || lowerMessage.contains("guarantee") || lowerMessage.contains("dicgc")) {
            return getResponse("is_money_safe", languageCode);
        }
        if (lowerMessage.contains("byaaj") || lowerMessage.contains("interest") || lowerMessage.contains("rate") || lowerMessage.contains("kitna milega")) {
            return getResponse("how_much_interest", languageCode);
        }
        if (lowerMessage.contains("tds") || lowerMessage.contains("tax")) {
            return getResponse("what_is_tds", languageCode);
        }
        if (lowerMessage.contains("nominee") || lowerMessage.contains("naam")) {
            return getResponse("what_is_nomination", languageCode);
        }

        return getDefaultResponse(languageCode);
    }

    private String getResponse(String key, String languageCode) {
        Map<String, String> responses = FALLBACK_FAQS.get(key);
        if (responses == null) return getDefaultResponse(languageCode);
        String response = responses.get(languageCode);
        return response != null ? response : responses.getOrDefault("hindi", getDefaultResponse(languageCode));
    }

    private String getDefaultResponse(String languageCode) {
        return switch (languageCode) {
            case "bhojpuri" -> "Maafi chahit baani, abhi hamra se iske baare mein baat naikhe ho paat. Thodi der baad dobara koshish karin.";
            case "bengali" -> "Durgaprity, ei muhurte ami ei bishaye kotha bolte parchi na. Pore abar cheshta koren.";
            case "marathi" -> "Maaf kara, sadhya mala he sangta yenaar nahi. Thoda vela nantar prayatna kara.";
            case "english" -> "Sorry, I'm unable to answer this right now. Please try again shortly.";
            default -> "Maafi chaahenge, abhi hum iska jawab nahi de pa rahe. Thodi der baad dobara koshish karein.";
        };
    }
}
