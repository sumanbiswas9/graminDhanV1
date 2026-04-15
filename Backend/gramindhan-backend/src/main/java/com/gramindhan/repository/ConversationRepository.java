package com.gramindhan.repository;

import com.gramindhan.model.ConversationDocument;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ConversationRepository extends MongoRepository<ConversationDocument, String> {

    Optional<ConversationDocument> findBySessionId(String sessionId);

    void deleteBySessionId(String sessionId);
}
