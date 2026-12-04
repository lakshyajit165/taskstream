package com.elkay.taskstream.exception;

import com.elkay.taskstream.payload.GenericResponse;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(BadRequestException.class)
    public ResponseEntity<GenericResponse<Void>> handleBadRequestException(BadRequestException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new GenericResponse<>(ex.getMessage(), true));
    }

    @ExceptionHandler(ResourceAlreadyExistsException.class)
    public ResponseEntity<GenericResponse<Void>> handleResourceAlreadyExistsException(ResourceAlreadyExistsException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(new GenericResponse<>(ex.getMessage(), true));
    }

    @ExceptionHandler(InternalServerError.class)
    public ResponseEntity<GenericResponse<Void>> handleInternalServerError(InternalServerError ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new GenericResponse<>(ex.getMessage(), true));
    }

    @ExceptionHandler(OAuthCredentialCryptoException.class)
    public ResponseEntity<GenericResponse<Void>> handleOAuthCredentialCryptoException(
            OAuthCredentialCryptoException ex, HttpServletRequest request) {
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new GenericResponse<>("Unable to process OAuth credentials", true));
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<GenericResponse<Void>> handleResourceNotFoundException(ResourceNotFoundException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(new GenericResponse<>(ex.getMessage(), true));
    }

    @ExceptionHandler(UnauthorizedException.class)
    public ResponseEntity<GenericResponse<Void>> handleUnauthorizedException(UnauthorizedException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new GenericResponse<>(ex.getMessage(), true));
    }

    @ExceptionHandler(ForbiddenException.class)
    public ResponseEntity<GenericResponse<Void>> handleForbiddenException(ForbiddenException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.FORBIDDEN).body(new GenericResponse<>(ex.getMessage(), true));
    }

    // ==================== Verification Code Exceptions ====================

    @ExceptionHandler(ExpiredCodeException.class)
    public ResponseEntity<GenericResponse<Void>> handleExpiredCodeException(ExpiredCodeException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new GenericResponse<>(ex.getMessage(), true));
    }

    @ExceptionHandler(InvalidCodeException.class)
    public ResponseEntity<GenericResponse<Void>> handleInvalidCodeException(InvalidCodeException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new GenericResponse<>(ex.getMessage(), true));
    }

    @ExceptionHandler(TooManyAttemptsException.class)
    public ResponseEntity<GenericResponse<Void>> handleTooManyAttemptsException(TooManyAttemptsException ex, HttpServletRequest request) {
        return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS).body(new GenericResponse<>(ex.getMessage(), true));
    }

    // This is triggered when request payload validation fails(jakarta validations)
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<GenericResponse<?>> handleValidationExceptions(MethodArgumentNotValidException ex) {
        String errorMessage = ex.getBindingResult()
                .getFieldErrors()
                .stream()
                .map(error -> error.getDefaultMessage())
                .findFirst()
                .orElse("Invalid input");
        return ResponseEntity.badRequest().body(new GenericResponse<>(errorMessage, true));
    }

    // to handle auth error with @PreAuthorize
    @ExceptionHandler(AuthorizationDeniedException.class)
    public ResponseEntity<GenericResponse<Void>> handleAuthorizationDeniedException(
            AuthorizationDeniedException ex, HttpServletRequest request) {
        return ResponseEntity
                .status(HttpStatus.FORBIDDEN)
                .body(new GenericResponse<>("User not authorized to perform this action", true));
    }

    // aws s3 exceptions
    @ExceptionHandler(InvalidUploadRequestException.class)
    public ResponseEntity<GenericResponse<Void>> handleInvalidUploadRequestException(
            AuthorizationDeniedException ex, HttpServletRequest request) {
        return ResponseEntity
                .status(HttpStatus.BAD_REQUEST)
                .body(new GenericResponse<>(ex.getMessage(), true));
    }

    @ExceptionHandler(S3PresignFailedException.class)
    public ResponseEntity<GenericResponse<Void>> handleS3PresignFailedException(
            AuthorizationDeniedException ex, HttpServletRequest request) {
        return ResponseEntity
                .status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new GenericResponse<>(ex.getMessage(), true));
    }

    // to handle all other exceptions
    @ExceptionHandler(Exception.class)
    public ResponseEntity<GenericResponse<Void>> handleAllExceptions(Exception ex, HttpServletRequest request) {
        ex.printStackTrace(); // optional logging
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(new GenericResponse<>("An unexpected error occurred", true));
    }


}
