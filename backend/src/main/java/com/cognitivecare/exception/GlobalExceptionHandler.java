package com.cognitivecare.exception;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import java.util.*;
@RestControllerAdvice
public class GlobalExceptionHandler {
 @ExceptionHandler(AuthException.class) public ResponseEntity<Map<String,Object>> auth(AuthException e){return ResponseEntity.status(e.getStatus()).body(Map.of("status",e.getStatus().value(),"message",e.getMessage()));}
 @ExceptionHandler(MethodArgumentNotValidException.class) public ResponseEntity<Map<String,Object>> validation(MethodArgumentNotValidException e){Map<String,String> errors=new LinkedHashMap<>();e.getBindingResult().getFieldErrors().forEach(f->errors.put(f.getField(),Objects.toString(f.getDefaultMessage(),"Invalid value")));return ResponseEntity.badRequest().body(Map.of("status",400,"message","Validation failed","errors",errors));}
 @ExceptionHandler(HttpMessageNotReadableException.class) public ResponseEntity<Map<String,Object>> malformed(){return ResponseEntity.badRequest().body(Map.of("status",400,"message","Invalid request body"));}
 @ExceptionHandler(DataIntegrityViolationException.class) public ResponseEntity<Map<String,Object>> conflict(){return ResponseEntity.status(409).body(Map.of("status",409,"message","Data conflicts with an existing record"));}
}