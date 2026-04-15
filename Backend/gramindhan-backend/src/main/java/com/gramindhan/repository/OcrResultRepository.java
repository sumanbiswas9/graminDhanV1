package com.gramindhan.repository;

import com.gramindhan.model.OcrResult;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface OcrResultRepository extends MongoRepository<OcrResult, String> {

    List<OcrResult> findBySessionId(String sessionId);
}
