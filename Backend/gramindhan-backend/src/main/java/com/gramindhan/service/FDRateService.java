package com.gramindhan.service;

import com.gramindhan.dto.FDRateResponseDTO;
import com.gramindhan.dto.MaturityCalculationRequestDTO;
import com.gramindhan.dto.MaturityCalculationResponseDTO;
import com.gramindhan.model.FDRate;
import com.gramindhan.repository.BranchLocationRepository;
import com.gramindhan.repository.FDRateRepository;
import com.gramindhan.util.MaturityCalculator;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class FDRateService {

    private final FDRateRepository fdRateRepository;
    private final BranchLocationRepository branchLocationRepository;
    private final MaturityCalculator maturityCalculator;
    private final StringRedisTemplate redisTemplate;
    private final ObjectMapper objectMapper;

    private static final Duration CACHE_TTL = Duration.ofHours(6);

    public List<FDRateResponseDTO> getAllRates(String city, Integer tenor, String sortBy) {
        // Try Redis cache first
        String cacheKey = buildCacheKey(city, tenor);
        try {
            String cached = redisTemplate.opsForValue().get(cacheKey);
            if (cached != null) {
                log.debug("FD rates cache hit: {}", cacheKey);
                return objectMapper.readValue(cached, new TypeReference<List<FDRateResponseDTO>>() {});
            }
        } catch (Exception e) {
            log.warn("Redis cache read failed: {}", e.getMessage());
        }

        // Cache miss — query DB
        List<FDRate> rates;
        if (city != null && !city.isBlank()) {
            rates = fdRateRepository.findCurrentRatesByCity(city);
        } else if (tenor != null) {
            rates = fdRateRepository.findByTenorMonthsAndIsCurrentTrueOrderByRatePercentDesc(tenor);
        } else {
            rates = fdRateRepository.findByIsCurrentTrueOrderByRatePercentDesc();
        }

        // Get branch counts per city if applicable
        Map<String, Integer> branchCounts = new HashMap<>();
        Set<String> bankIdsInCity = new HashSet<>();
        if (city != null && !city.isBlank()) {
            List<Object[]> counts = branchLocationRepository.countBranchesByBankInCity(city);
            for (Object[] row : counts) {
                branchCounts.put((String) row[0], ((Long) row[1]).intValue());
                bankIdsInCity.add((String) row[0]);
            }
        }

        List<FDRateResponseDTO> result = rates.stream()
                .map(rate -> {
                    String bankId = rate.getBank().getId();
                    FDRateResponseDTO dto = FDRateResponseDTO.builder()
                            .bankId(bankId)
                            .bankName(rate.getBank().getName())
                            .tenor(rate.getTenorMonths())
                            .ratePercent(rate.getRatePercent())
                            .seniorCitizenRatePercent(rate.getSeniorRatePercent())
                            .minAmount(rate.getMinAmount())
                            .maxAmount(rate.getMaxAmount())
                            .hasBranchInCity(city != null ? bankIdsInCity.contains(bankId) : null)
                            .branchCount(branchCounts.getOrDefault(bankId, 0))
                            .payoutOptions(rate.getPayoutOptionsList())
                            .isTaxSaver(rate.getIsTaxSaver())
                            .lastUpdated(rate.getUpdatedAt() != null ? rate.getUpdatedAt().toString() : null)
                            .build();
                    return dto;
                })
                .collect(Collectors.toList());

        // Assign best-for tags
        assignBestForTags(result);

        // Store in cache
        try {
            redisTemplate.opsForValue().set(cacheKey, objectMapper.writeValueAsString(result), CACHE_TTL);
            log.debug("FD rates cached: {}", cacheKey);
        } catch (Exception e) {
            log.warn("Redis cache write failed: {}", e.getMessage());
        }

        return result;
    }

    public List<FDRateResponseDTO> getRatesByBank(String bankId) {
        List<FDRate> rates = fdRateRepository.findByBankIdAndIsCurrentTrue(bankId);
        return rates.stream()
                .map(rate -> FDRateResponseDTO.builder()
                        .bankId(rate.getBank().getId())
                        .bankName(rate.getBank().getName())
                        .tenor(rate.getTenorMonths())
                        .ratePercent(rate.getRatePercent())
                        .seniorCitizenRatePercent(rate.getSeniorRatePercent())
                        .minAmount(rate.getMinAmount())
                        .maxAmount(rate.getMaxAmount())
                        .payoutOptions(rate.getPayoutOptionsList())
                        .isTaxSaver(rate.getIsTaxSaver())
                        .lastUpdated(rate.getUpdatedAt() != null ? rate.getUpdatedAt().toString() : null)
                        .build())
                .collect(Collectors.toList());
    }

    public MaturityCalculationResponseDTO calculate(MaturityCalculationRequestDTO request) {
        return maturityCalculator.calculate(
                request.getPrincipal(),
                request.getRatePercent(),
                request.getTenorMonths(),
                request.getPayoutType(),
                request.getIsSeniorCitizen(),
                request.getApplyTDS(),
                request.getPanProvided()
        );
    }

    private void assignBestForTags(List<FDRateResponseDTO> rates) {
        if (rates.isEmpty()) return;

        // Highest rate
        rates.stream()
                .max(Comparator.comparing(FDRateResponseDTO::getRatePercent))
                .ifPresent(r -> r.setBestForTag("highest_rate"));

        // SBI gets trust tag
        rates.stream()
                .filter(r -> "sbi".equals(r.getBankId()))
                .findFirst()
                .ifPresent(r -> {
                    if (r.getBestForTag() == null) r.setBestForTag("maximum_trust");
                });

        // HDFC gets reliability tag
        rates.stream()
                .filter(r -> "hdfc".equals(r.getBankId()))
                .findFirst()
                .ifPresent(r -> {
                    if (r.getBestForTag() == null) r.setBestForTag("most_reliable");
                });
    }

    public void invalidateCache() {
        try {
            Set<String> keys = redisTemplate.keys("fdrates:*");
            if (keys != null && !keys.isEmpty()) {
                redisTemplate.delete(keys);
            }
            log.info("FD rates cache invalidated");
        } catch (Exception e) {
            log.warn("Failed to invalidate FD rates cache: {}", e.getMessage());
        }
    }

    private String buildCacheKey(String city, Integer tenor) {
        if (city != null && !city.isBlank()) {
            return "fdrates:city:" + city.toLowerCase();
        } else if (tenor != null) {
            return "fdrates:tenor:" + tenor;
        }
        return "fdrates:all";
    }
}
