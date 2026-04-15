package com.gramindhan.repository;

import com.gramindhan.model.RbiConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RbiConfigRepository extends JpaRepository<RbiConfig, String> {
}
