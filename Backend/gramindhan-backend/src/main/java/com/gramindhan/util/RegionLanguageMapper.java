package com.gramindhan.util;

import org.springframework.stereotype.Component;

import java.util.Map;

@Component
public class RegionLanguageMapper {

    private static final Map<String, String> CITY_LANGUAGE_MAP = Map.ofEntries(
            Map.entry("gorakhpur", "bhojpuri"),
            Map.entry("varanasi", "bhojpuri"),
            Map.entry("balia", "bhojpuri"),
            Map.entry("deoria", "bhojpuri"),
            Map.entry("mau", "bhojpuri"),
            Map.entry("azamgarh", "bhojpuri"),
            Map.entry("ghazipur", "bhojpuri"),
            Map.entry("patna", "bhojpuri"),
            Map.entry("muzaffarpur", "bhojpuri"),
            Map.entry("gaya", "bhojpuri"),
            Map.entry("bhagalpur", "bhojpuri"),
            Map.entry("kolkata", "bengali"),
            Map.entry("howrah", "bengali"),
            Map.entry("durgapur", "bengali"),
            Map.entry("asansol", "bengali"),
            Map.entry("siliguri", "bengali"),
            Map.entry("pune", "marathi"),
            Map.entry("mumbai", "marathi"),
            Map.entry("nagpur", "marathi"),
            Map.entry("nashik", "marathi"),
            Map.entry("aurangabad", "marathi"),
            Map.entry("thane", "marathi"),
            Map.entry("lucknow", "hindi"),
            Map.entry("kanpur", "hindi"),
            Map.entry("agra", "hindi"),
            Map.entry("prayagraj", "hindi"),
            Map.entry("noida", "hindi"),
            Map.entry("ghaziabad", "hindi"),
            Map.entry("meerut", "hindi"),
            Map.entry("jaipur", "hindi"),
            Map.entry("delhi", "hindi"),
            Map.entry("new delhi", "hindi"),
            Map.entry("bhopal", "hindi"),
            Map.entry("indore", "hindi")
    );

    private static final Map<String, String> STATE_LANGUAGE_MAP = Map.of(
            "bihar", "bhojpuri",
            "west bengal", "bengali",
            "maharashtra", "marathi",
            "uttar pradesh", "hindi",
            "madhya pradesh", "hindi",
            "rajasthan", "hindi",
            "delhi", "hindi",
            "haryana", "hindi",
            "uttarakhand", "hindi",
            "chhattisgarh", "hindi"
    );

    private static final Map<String, String> BROWSER_LANG_MAP = Map.of(
            "hi", "hindi",
            "hi-IN", "hindi",
            "bn", "bengali",
            "bn-IN", "bengali",
            "mr", "marathi",
            "mr-IN", "marathi",
            "en", "english",
            "en-IN", "english",
            "en-US", "english"
    );

    private static final Map<String, String> LANGUAGE_TO_BHASHINI = Map.of(
            "bhojpuri", "bho",
            "hindi", "hi",
            "bengali", "bn",
            "marathi", "mr",
            "english", "en"
    );

    public String getLanguageByCity(String city) {
        if (city == null) return null;
        return CITY_LANGUAGE_MAP.get(city.toLowerCase().trim());
    }

    public String getLanguageByCityOrState(String city, String state) {
        String lang = getLanguageByCity(city);
        if (lang != null) return lang;
        if (state != null) {
            return STATE_LANGUAGE_MAP.get(state.toLowerCase().trim());
        }
        return null;
    }

    public String getLanguageFromBrowserHeader(String acceptLanguage) {
        if (acceptLanguage == null) return null;
        // Parse primary language from Accept-Language header
        String primary = acceptLanguage.split(",")[0].trim();
        String lang = BROWSER_LANG_MAP.get(primary);
        if (lang != null) return lang;
        // Try without region
        String langOnly = primary.split("-")[0];
        return BROWSER_LANG_MAP.get(langOnly);
    }

    public String toBhashiniCode(String language) {
        if (language == null) return "hi";
        return LANGUAGE_TO_BHASHINI.getOrDefault(language.toLowerCase(), "hi");
    }

    public boolean isSupported(String language) {
        return LANGUAGE_TO_BHASHINI.containsKey(language.toLowerCase());
    }
}
