package com.sandrasart.artworkservice.service;

// Thrown when an uploaded file's MIME type is not an allowed image type
public class InvalidFileTypeException extends RuntimeException {
    public InvalidFileTypeException(String message) {
        super(message);
    }
}