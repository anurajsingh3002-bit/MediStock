package com.medistock.useraccess.config;

import com.medistock.useraccess.entity.AppUser;
import com.medistock.useraccess.repository.AppUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@Configuration
public class DemoUserInitializer {

    @Bean
    CommandLineRunner createDemoUser(AppUserRepository users) {

        return args -> {

            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

            createIfMissing(users, encoder, "pharmacist", "Pharmacist (Main Counter)");
            createIfMissing(users, encoder, "pharmacist2", "Pharmacist (Branch 2)");
            createIfMissing(users, encoder, "pharmacist3", "Pharmacist (Branch 3)");
        };
    }

    private void createIfMissing(AppUserRepository users, BCryptPasswordEncoder encoder, String username, String displayName) {

        if (users.findByUsernameIgnoreCase(username).isEmpty()) {

            AppUser user = new AppUser();

            user.setUsername(username);
            user.setDisplayName(displayName);
            user.setPasswordHash(encoder.encode("medistock123"));

            users.save(user);
        }
    }
}