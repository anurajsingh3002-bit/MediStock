package com.medistock.useraccess.controller;

import com.medistock.useraccess.entity.AppUser;
import com.medistock.useraccess.repository.AppUserRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {
    private final AppUserRepository users;

    public ProfileController(AppUserRepository users) { this.users = users; }

    @GetMapping
    public Map<String, Object> getProfile(@RequestHeader("X-Auth-Username") String username) {
        AppUser user = find(username);
        return Map.of("username", user.getUsername(), "displayName", user.getDisplayName(), "avatarData", user.getAvatarData() == null ? "" : user.getAvatarData());
    }

    @DeleteMapping
    public ResponseEntity<Void> deleteProfile(@RequestHeader("X-Auth-Username") String username) {
        AppUser user = find(username);
        users.delete(user);
        return ResponseEntity.noContent().build();
    }

    @PutMapping
    public ResponseEntity<Map<String, Object>> updateProfile(
            @Valid @RequestBody ProfileRequest request,
            @RequestHeader("X-Auth-Username") String username) {
        AppUser user = find(username);
        user.setDisplayName(request.displayName().trim());
        if (request.avatarData() != null && request.avatarData().length() > 1_400_000) {
            throw new IllegalArgumentException("Profile photo is too large. Please choose an image under 1 MB.");
        }
        user.setAvatarData(request.avatarData() == null || request.avatarData().isBlank() ? null : request.avatarData());
        AppUser saved = users.save(user);
        return ResponseEntity.ok(Map.of("username", saved.getUsername(), "displayName", saved.getDisplayName(), "avatarData", saved.getAvatarData() == null ? "" : saved.getAvatarData()));
    }

    private AppUser find(String username) {
        return users.findByUsernameIgnoreCase(username).orElseThrow(() -> new IllegalArgumentException("Profile not found."));
    }

    public record ProfileRequest(
            @jakarta.validation.constraints.NotBlank(message = "Full name is required.")
            @Size(min = 2, max = 120, message = "Full name must be between 2 and 120 characters.")
            String displayName, String avatarData) {}
}
