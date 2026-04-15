package com.gramindhan.util;

import com.gramindhan.dto.MaturityCalculationResponseDTO;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;

@Component
public class MaturityCalculator {

    private static final BigDecimal HUNDRED = new BigDecimal("100");
    private static final BigDecimal FOUR = new BigDecimal("4");
    private static final BigDecimal TWELVE = new BigDecimal("12");
    private static final BigDecimal SENIOR_BONUS = new BigDecimal("0.50");

    // TDS thresholds
    private static final BigDecimal TDS_THRESHOLD_REGULAR = new BigDecimal("40000");
    private static final BigDecimal TDS_THRESHOLD_SENIOR = new BigDecimal("50000");
    private static final int TDS_RATE_WITH_PAN = 10;
    private static final int TDS_RATE_WITHOUT_PAN = 20;

    // Local equivalent rates (approximate current market prices)
    private static final BigDecimal RICE_BAG_PRICE = new BigDecimal("1800"); // per 50kg bag (as per documentation)
    private static final BigDecimal FERTILIZER_BAG_PRICE = new BigDecimal("1200"); // per 50kg bag
    private static final BigDecimal MONTHLY_KHAD_BEEJ = new BigDecimal("2500");     // monthly agri input cost

    public MaturityCalculationResponseDTO calculate(
            BigDecimal principal,
            BigDecimal ratePercent,
            int tenorMonths,
            String payoutType,
            boolean isSeniorCitizen,
            boolean applyTDS,
            boolean panProvided
    ) {
        BigDecimal effectiveRate = ratePercent;
        if (isSeniorCitizen) {
            effectiveRate = effectiveRate.add(SENIOR_BONUS);
        }

        BigDecimal interestEarned;
        BigDecimal maturityAmount;

        switch (payoutType != null ? payoutType : "at_maturity") {
            case "monthly":
                // Simple interest paid monthly
                interestEarned = principal.multiply(effectiveRate)
                        .multiply(new BigDecimal(tenorMonths))
                        .divide(TWELVE.multiply(HUNDRED), 2, RoundingMode.HALF_UP);
                maturityAmount = principal.add(interestEarned);
                break;

            case "quarterly":
                // Compounded quarterly
                BigDecimal quarterlyRate = effectiveRate.divide(FOUR.multiply(HUNDRED), 10, RoundingMode.HALF_UP);
                int quarters = tenorMonths / 3;
                BigDecimal compoundFactor = BigDecimal.ONE.add(quarterlyRate).pow(quarters, MathContext.DECIMAL128);
                maturityAmount = principal.multiply(compoundFactor).setScale(2, RoundingMode.HALF_UP);
                interestEarned = maturityAmount.subtract(principal);
                break;

            case "at_maturity":
            default:
                // Compounded quarterly (standard FD compounding)
                quarterlyRate = effectiveRate.divide(FOUR.multiply(HUNDRED), 10, RoundingMode.HALF_UP);
                quarters = tenorMonths / 3;
                // Handle non-quarter-aligned tenors
                int remainingMonths = tenorMonths % 3;
                compoundFactor = BigDecimal.ONE.add(quarterlyRate).pow(quarters, MathContext.DECIMAL128);

                if (remainingMonths > 0) {
                    BigDecimal monthlyRate = effectiveRate.divide(TWELVE.multiply(HUNDRED), 10, RoundingMode.HALF_UP);
                    BigDecimal remainFactor = BigDecimal.ONE.add(monthlyRate.multiply(new BigDecimal(remainingMonths)));
                    compoundFactor = compoundFactor.multiply(remainFactor);
                }

                maturityAmount = principal.multiply(compoundFactor).setScale(2, RoundingMode.HALF_UP);
                interestEarned = maturityAmount.subtract(principal);
                break;
        }

        // TDS calculation — compare ANNUALIZED interest against threshold
        BigDecimal tdsAmount = BigDecimal.ZERO;
        int tdsRate = 0;
        if (applyTDS) {
            // Annualize: total interest / tenor years
            BigDecimal annualInterest = interestEarned.multiply(TWELVE)
                    .divide(new BigDecimal(tenorMonths), 2, RoundingMode.HALF_UP);
            BigDecimal threshold = isSeniorCitizen ? TDS_THRESHOLD_SENIOR : TDS_THRESHOLD_REGULAR;
            if (annualInterest.compareTo(threshold) > 0) {
                tdsRate = panProvided ? TDS_RATE_WITH_PAN : TDS_RATE_WITHOUT_PAN;
                tdsAmount = interestEarned.multiply(new BigDecimal(tdsRate))
                        .divide(HUNDRED, 2, RoundingMode.HALF_UP);
            }
        }

        BigDecimal netMaturity = maturityAmount.subtract(tdsAmount);
        LocalDate maturityDate = LocalDate.now().plusMonths(tenorMonths);

        // Local equivalents
        Map<String, Object> localEquivalents = new HashMap<>();
        localEquivalents.put("riceBagsKg50", interestEarned.divide(RICE_BAG_PRICE, 0, RoundingMode.FLOOR).intValue());
        localEquivalents.put("fertilizerBagsKg50", interestEarned.divide(FERTILIZER_BAG_PRICE, 0, RoundingMode.FLOOR).intValue());
        localEquivalents.put("monthsOfKhadBeej", interestEarned.divide(MONTHLY_KHAD_BEEJ, 0, RoundingMode.FLOOR).intValue());
        localEquivalents.put("description_hindi",
                "lagbhag " + localEquivalents.get("riceBagsKg50") + " bori chawal ke barabar");

        return MaturityCalculationResponseDTO.builder()
                .principal(principal)
                .ratePercent(ratePercent)
                .effectiveRate(effectiveRate)
                .tenorMonths(tenorMonths)
                .maturityAmount(maturityAmount)
                .interestEarned(interestEarned)
                .tdsRate(tdsRate)
                .tdsAmount(tdsAmount)
                .netMaturityAmount(netMaturity)
                .maturityDate(maturityDate)
                .localEquivalents(localEquivalents)
                .seniorCitizenBonusApplied(isSeniorCitizen)
                .build();
    }
}
