package com.medistock.useraccess.service;

import com.medistock.useraccess.entity.AppUser;
import com.medistock.useraccess.repository.AppUserRepository;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final AppUserRepository appUserRepository;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    public AuthService(AppUserRepository appUserRepository) {
        this.appUserRepository = appUserRepository;
    }

    public AppUser register(String displayName, String username, String password, String avatarData) {

        String normalizedUsername = username.trim();

        if (appUserRepository.findByUsernameIgnoreCase(normalizedUsername).isPresent()) {
            throw new IllegalArgumentException("Username already exists. Please choose another username.");
        }

        AppUser user = new AppUser();
        user.setUsername(normalizedUsername);
        user.setDisplayName(displayName.trim());
        if (avatarData != null && avatarData.length() > 1_400_000) throw new IllegalArgumentException("Profile photo is too large. Please choose an image under 1 MB.");
        user.setPasswordHash(encoder.encode(password));
        user.setAvatarData(avatarData == null || avatarData.isBlank() ? null : avatarData);

        return appUserRepository.save(user);
    }

    public AppUser login(String username, String password) {

        AppUser user = appUserRepository
                .findByUsernameIgnoreCase(username.trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid username or password"));

        if (!encoder.matches(password, user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid username or password");
        }

        return user;
    }
}