package com.gramindhan.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.mongodb.config.EnableMongoAuditing;
import org.springframework.data.mongodb.repository.config.EnableMongoRepositories;

@Configuration
@EnableMongoAuditing
@EnableMongoRepositories(basePackages = "com.gramindhan.repository")
public class MongoConfig {
    // MongoDB auto-configuration handles connection via spring.data.mongodb.uri
}
