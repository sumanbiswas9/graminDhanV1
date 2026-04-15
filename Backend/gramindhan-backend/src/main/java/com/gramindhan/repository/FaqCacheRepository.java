package com.gramindhan.repository;

import com.gramindhan.model.FaqCache;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FaqCacheRepository extends MongoRepository<FaqCache, String> {

    Optional<FaqCache> findByQuestionKey(String questionKey);

    List<FaqCache> findByKeywordsContainingAndIsActiveTrue(String keyword);

    List<FaqCache> findByIsActiveTrueOrderByPriorityAsc();
}
