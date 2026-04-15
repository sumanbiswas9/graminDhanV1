package com.gramindhan.repository;

import com.gramindhan.model.BranchLocation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BranchLocationRepository extends JpaRepository<BranchLocation, UUID> {

    List<BranchLocation> findByCityIgnoreCaseAndIsActiveTrue(String city);

    List<BranchLocation> findByBankIdAndCityIgnoreCaseAndIsActiveTrue(String bankId, String city);

    @Query("SELECT b.bank.id, COUNT(b) FROM BranchLocation b WHERE LOWER(b.city) = LOWER(:city) AND b.isActive = true GROUP BY b.bank.id")
    List<Object[]> countBranchesByBankInCity(String city);

    @Query("SELECT DISTINCT b.bank.id FROM BranchLocation b WHERE LOWER(b.city) = LOWER(:city) AND b.isActive = true")
    List<String> findBankIdsInCity(String city);
}
