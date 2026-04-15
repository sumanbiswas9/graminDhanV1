package com.gramindhan.service;

import com.gramindhan.model.RbiConfig;
import com.gramindhan.repository.RbiConfigRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
@Slf4j
public class RBICycleService {

    private final RbiConfigRepository rbiConfigRepository;
    private final StringRedisTemplate redisTemplate;

    public String getRateStance() {
        // Check Redis first
        try {
            String cached = redisTemplate.opsForValue().get("rbi:stance");
            if (cached != null) return cached;
        } catch (Exception e) {
            log.warn("Redis lookup failed for RBI stance: {}", e.getMessage());
        }

        Optional<RbiConfig> config = rbiConfigRepository.findById("rate_stance");
        String stance = config.map(RbiConfig::getValue).orElse("neutral");

        try {
            redisTemplate.opsForValue().set("rbi:stance", stance);
        } catch (Exception e) {
            log.warn("Failed to cache RBI stance: {}", e.getMessage());
        }

        return stance;
    }

    public Map<String, String> getAdvice(String stance, String language) {
        String advice;
        String recommendation;

        switch (stance) {
            case "rising" -> {
                advice = getLocalised("rising_advice", language);
                recommendation = "short_tenor";
            }
            case "falling" -> {
                advice = getLocalised("falling_advice", language);
                recommendation = "long_tenor";
            }
            default -> {
                advice = getLocalised("neutral_advice", language);
                recommendation = "any";
            }
        }

        return Map.of(
                "stance", stance,
                "advice", advice,
                "recommendation", recommendation
        );
    }

    public void updateStance(String newStance, String updatedBy) {
        RbiConfig config = rbiConfigRepository.findById("rate_stance")
                .orElse(RbiConfig.builder().key("rate_stance").build());
        config.setValue(newStance);
        config.setUpdatedBy(updatedBy);
        rbiConfigRepository.save(config);

        try {
            redisTemplate.opsForValue().set("rbi:stance", newStance);
        } catch (Exception e) {
            log.warn("Failed to update Redis cache for RBI stance: {}", e.getMessage());
        }
    }

    private String getLocalised(String key, String language) {
        return switch (key) {
            case "rising_advice" -> switch (language) {
                case "bhojpuri" -> "Thoda rukin — agli meeting mein rate aur badh sakta ba. Chhota tenor better ba.";
                case "hindi" -> "Thoda ruko — agli meeting mein rate aur badh sakti hai. Short tenor better hai.";
                case "english" -> "Wait a bit — rates may rise further in the next MPC meeting. Short-term FDs are better.";
                default -> "Thoda ruko — agli meeting mein rate aur badh sakti hai.";
            };
            case "falling_advice" -> switch (language) {
                case "bhojpuri" -> "Abhi lock karin — baad mein rate kam ho sakta ba. Lamba tenor le lin.";
                case "hindi" -> "Abhi lock karna samajhdari hai — baad mein rate kam ho sakti hai. Long tenor lo.";
                case "english" -> "Lock in now — rates may fall after the next MPC meeting. Long-term FDs are better.";
                default -> "Abhi lock karna samajhdari hai — baad mein rate kam ho sakti hai.";
            };
            default -> switch (language) {
                case "bhojpuri" -> "Rate stable ba — abhi ya thodi der baad, duno theek ba.";
                case "hindi" -> "Rate stable hai — abhi ya thodi der baad, dono theek hai.";
                case "english" -> "Rates are stable — it's fine to invest now or wait.";
                default -> "Rate stable hai — abhi ya thodi der baad, dono theek hai.";
            };
        };
    }
}
