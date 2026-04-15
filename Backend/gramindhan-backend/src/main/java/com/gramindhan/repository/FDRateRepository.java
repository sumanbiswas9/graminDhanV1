package com.gramindhan.repository;

import com.gramindhan.model.FDRate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface FDRateRepository extends JpaRepository<FDRate, UUID> {

    List<FDRate> findByIsCurrentTrueOrderByRatePercentDesc();

    List<FDRate> findByBankIdAndIsCurrentTrue(String bankId);

    List<FDRate> findByTenorMonthsAndIsCurrentTrueOrderByRatePercentDesc(Integer tenorMonths);

    @Query("SELECT r FROM FDRate r JOIN r.bank b WHERE r.isCurrent = true AND b.id IN " +
           "(SELECT DISTINCT bl.bank.id FROM BranchLocation bl WHERE LOWER(bl.city) = LOWER(:city)) " +
           "ORDER BY r.ratePercent DESC")
    List<FDRate> findCurrentRatesByCity(String city);

    @Query("SELECT r FROM FDRate r WHERE r.isCurrent = true AND r.bank.id = :bankId AND r.tenorMonths = :tenorMonths")
    FDRate findCurrentRate(String bankId, Integer tenorMonths);
}
