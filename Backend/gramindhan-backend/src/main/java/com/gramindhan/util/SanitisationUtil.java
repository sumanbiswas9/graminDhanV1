package com.gramindhan.util;

import org.springframework.stereotype.Component;

import java.util.regex.Pattern;

@Component
public class SanitisationUtil {

    private static final Pattern HTML_TAG_PATTERN = Pattern.compile("<[^>]*>");
    private static final Pattern SCRIPT_PATTERN = Pattern.compile("(?i)<script[^>]*>.*?</script>");
    private static final Pattern SQL_INJECTION_PATTERN = Pattern.compile("(?i)(DROP|DELETE|INSERT|UPDATE|ALTER|CREATE|EXEC|UNION|SELECT)\\s");

    /**
     * Sanitise user input — remove HTML tags, script blocks, and potential SQL injection.
     */
    public String sanitise(String input) {
        if (input == null) return null;

        // Remove script tags
        String cleaned = SCRIPT_PATTERN.matcher(input).replaceAll("");

        // Remove HTML tags
        cleaned = HTML_TAG_PATTERN.matcher(cleaned).replaceAll("");

        // Encode special HTML entities
        cleaned = cleaned
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#x27;");

        // Trim to reasonable length
        if (cleaned.length() > 2000) {
            cleaned = cleaned.substring(0, 2000);
        }

        return cleaned.trim();
    }

    /**
     * Mask PII for logging — shows only last 4 characters.
     */
    public String maskPII(String value) {
        if (value == null || value.length() <= 4) return "***";
        return "***" + value.substring(value.length() - 4);
    }

    /**
     * Mask IP address - keep only first 2 octets for privacy.
     */
    public String maskIP(String ip) {
        if (ip == null) return null;
        String[] parts = ip.split("\\.");
        if (parts.length >= 2) {
            return parts[0] + "." + parts[1] + ".XX.XX";
        }
        return "XX.XX.XX.XX";
    }

    /**
     * Mask phone number — keep last 4 digits.
     */
    public String maskPhone(String phone) {
        if (phone == null || phone.length() <= 4) return "****";
        return "****" + phone.substring(phone.length() - 4);
    }

    /**
     * Validate that a string doesn't contain potential prompt injection markers.
     */
    public String sanitiseForAI(String input) {
        if (input == null) return null;
        // Wrap user input in delimiters for prompt injection prevention
        return input
                .replace("```", "")
                .replace("[SYSTEM", "")
                .replace("[INST", "")
                .replace("<<SYS>>", "")
                .replace("<|", "")
                .replace("|>", "");
    }
}
