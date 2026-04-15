package com.gramindhan.exception;

public class BhashiniAPIException extends RuntimeException {
    public BhashiniAPIException(String message) {
        super(message);
    }
    public BhashiniAPIException(String message, Throwable cause) {
        super(message, cause);
    }
}
