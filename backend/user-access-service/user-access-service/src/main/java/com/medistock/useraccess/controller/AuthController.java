package com.medistock.useraccess.controller;

import com.medistock.useraccess.entity.AppUser;
import com.medistock.useraccess.security.JwtUtil;
import com.medistock.useraccess.service.AuthService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final JwtUtil jwtUtil;
    public AuthController(AuthService authService, JwtUtil jwtUtil) { this.authService = authService; this.jwtUtil = jwtUtil; }

    @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> register(@Valid @RequestBody RegisterRequest request) {
        if (!request.password().equals(request.confirmPassword())) throw new IllegalArgumentException("Passwords do not match.");
        AppUser user = authService.register(request.displayName(), request.username(), request.password(), request.avatarData());
        return Map.of("username", user.getUsername(), "displayName", user.getDisplayName());
    }

    @PostMapping("/login")
    public Map<String, String> login(@Valid @RequestBody LoginRequest request) {
        AppUser user = authService.login(request.username(), request.password());
        String token = jwtUtil.generateToken(user.getUsername(), user.getDisplayName());
        return Map.of("username", user.getUsername(), "displayName", user.getDisplayName(), "token", token, "avatarData", user.getAvatarData() == null ? "" : user.getAvatarData());
    }

    public record LoginRequest(@NotBlank(message = "Username is required.") String username, @NotBlank(message = "Password is required.") String password) {}
    public record RegisterRequest(
            @NotBlank(message = "Full name is required.") @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.") String displayName,
            @NotBlank(message = "Username is required.") @Pattern(regexp = "^[a-zA-Z0-9_.]{3,80}$", message = "Username must be 3-80 characters using letters, numbers, '_' or '.'.") String username,
            @NotBlank(message = "Password is required.") @Size(min = 6, max = 100, message = "Password must be at least 6 characters.") String password,
            @NotBlank(message = "Please confirm your password.") String confirmPassword, String avatarData) {}

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public Map<String, String> handleBadRequest(IllegalArgumentException exception) { return Map.of("message", exception.getMessage() == null ? "Invalid request." : exception.getMessage()); }
}
