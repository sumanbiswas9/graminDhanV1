package com.gramindhan.exception;

import lombok.Getter;

@Getter
public class AIProviderException extends RuntimeException {
    private final String lastUserMessage;

    public AIProviderException(String message, String lastUserMessage) {
        super(message);
        this.lastUserMessage = lastUserMessage;
    }
    public AIProviderException(String message, String lastUserMessage, Throwable cause) {
        super(message, cause);
        this.lastUserMessage = lastUserMessage;
    }
}
