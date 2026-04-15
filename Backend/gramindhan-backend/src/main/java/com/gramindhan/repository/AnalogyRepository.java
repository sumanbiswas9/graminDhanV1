package com.gramindhan.repository;

import com.gramindhan.model.AnalogyEntry;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AnalogyRepository extends MongoRepository<AnalogyEntry, String> {

    Optional<AnalogyEntry> findByTerm(String term);

    List<AnalogyEntry> findByCategory(String category);

    List<AnalogyEntry> findByIsActiveTrue();
}
