package com.gramindhan.service;

import com.gramindhan.dto.LanguageDetectResponseDTO;
import com.gramindhan.util.RegionLanguageMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class LanguageDetectionService {

    private final RegionLanguageMapper regionLanguageMapper;
    private final StringRedisTemplate redisTemplate;
    private final WebClient.Builder webClientBuilder;

    @Value("${ipapi.base-url}")
    private String ipapiBaseUrl;

    @Value("${ipapi.api-key:}")
    private String ipapiKey;

    public LanguageDetectResponseDTO detect(Double lat, Double lng, String ip, String browserLang) {
        // Priority 1: GPS
        if (lat != null && lng != null) {
            LanguageDetectResponseDTO result = detectFromGPS(lat, lng);
            if (result != null) return result;
        }

        // Priority 2: IP Geolocation
        if (ip != null && !ip.isBlank()) {
            LanguageDetectResponseDTO result = detectFromIP(ip);
            if (result != null) return result;
        }

        // Priority 3: Browser
        if (browserLang != null && !browserLang.isBlank()) {
            String lang = regionLanguageMapper.getLanguageFromBrowserHeader(browserLang);
            if (lang != null) {
                return LanguageDetectResponseDTO.builder()
                        .detectedLanguage(lang)
                        .languageCode(regionLanguageMapper.toBhashiniCode(lang))
                        .detectionSource("browser")
                        .confidence(0.70)
                        .fallbackLanguage("hindi")
                        .build();
            }
        }

        // Default: Hindi
        return LanguageDetectResponseDTO.builder()
                .detectedLanguage("hindi")
                .languageCode("hi")
                .detectionSource("default")
                .confidence(0.50)
                .fallbackLanguage("english")
                .build();
    }

    private LanguageDetectResponseDTO detectFromGPS(Double lat, Double lng) {
        try {
            // Use reverse geocoding — for hackathon, use simple bounding box logic
            String city = reverseGeocodeSimple(lat, lng);
            if (city != null) {
                String lang = regionLanguageMapper.getLanguageByCity(city);
                if (lang != null) {
                    return LanguageDetectResponseDTO.builder()
                            .detectedLanguage(lang)
                            .languageCode(regionLanguageMapper.toBhashiniCode(lang))
                            .detectionSource("gps")
                            .city(city)
                            .confidence(0.95)
                            .fallbackLanguage("hindi")
                            .build();
                }
            }
        } catch (Exception e) {
            log.warn("GPS language detection failed: {}", e.getMessage());
        }
        return null;
    }

    private LanguageDetectResponseDTO detectFromIP(String ip) {
        try {
            // Check Redis cache
            String cacheKey = "lang:detect:" + ip;
            String cached = redisTemplate.opsForValue().get(cacheKey);
            if (cached != null) {
                String[] parts = cached.split("\\|");
                return LanguageDetectResponseDTO.builder()
                        .detectedLanguage(parts[0])
                        .languageCode(regionLanguageMapper.toBhashiniCode(parts[0]))
                        .detectionSource("ip")
                        .city(parts.length > 1 ? parts[1] : null)
                        .state(parts.length > 2 ? parts[2] : null)
                        .confidence(0.85)
                        .fallbackLanguage("hindi")
                        .build();
            }

            // Call ipapi.co
            String url = ipapiBaseUrl + "/" + ip + "/json/";
            if (ipapiKey != null && !ipapiKey.isBlank()) {
                url += "?key=" + ipapiKey;
            }

            Map<String, Object> geoData = webClientBuilder.build()
                    .get()
                    .uri(url)
                    .retrieve()
                    .bodyToMono(Map.class)
                    .block(Duration.ofSeconds(5));

            if (geoData != null && "IN".equals(geoData.get("country_code"))) {
                String city = (String) geoData.get("city");
                String state = (String) geoData.get("region");
                String lang = regionLanguageMapper.getLanguageByCityOrState(city, state);

                if (lang != null) {
                    // Cache for 1 hour
                    redisTemplate.opsForValue().set(cacheKey, lang + "|" + city + "|" + state, Duration.ofHours(1));

                    return LanguageDetectResponseDTO.builder()
                            .detectedLanguage(lang)
                            .languageCode(regionLanguageMapper.toBhashiniCode(lang))
                            .detectionSource("ip")
                            .city(city)
                            .state(state)
                            .confidence(0.85)
                            .fallbackLanguage("hindi")
                            .build();
                }
            }
        } catch (Exception e) {
            log.warn("IP language detection failed: {}", e.getMessage());
        }
        return null;
    }

    /**
     * Simple reverse geocoding for hackathon — uses lat/lng bounding boxes for key cities.
     */
    private String reverseGeocodeSimple(Double lat, Double lng) {
        // Gorakhpur: 26.76, 83.37
        if (isNear(lat, lng, 26.76, 83.37, 0.5)) return "Gorakhpur";
        // Varanasi: 25.32, 83.01
        if (isNear(lat, lng, 25.32, 83.01, 0.5)) return "Varanasi";
        // Patna: 25.60, 85.12
        if (isNear(lat, lng, 25.60, 85.12, 0.5)) return "Patna";
        // Kolkata: 22.57, 88.36
        if (isNear(lat, lng, 22.57, 88.36, 0.5)) return "Kolkata";
        // Mumbai: 19.08, 72.88
        if (isNear(lat, lng, 19.08, 72.88, 0.5)) return "Mumbai";
        // Pune: 18.52, 73.86
        if (isNear(lat, lng, 18.52, 73.86, 0.5)) return "Pune";
        // Lucknow: 26.85, 80.95
        if (isNear(lat, lng, 26.85, 80.95, 0.5)) return "Lucknow";
        // Delhi: 28.61, 77.21
        if (isNear(lat, lng, 28.61, 77.21, 0.5)) return "Delhi";

        return null;
    }

    private boolean isNear(double lat, double lng, double targetLat, double targetLng, double radius) {
        return Math.abs(lat - targetLat) < radius && Math.abs(lng - targetLng) < radius;
    }
}
