package com.pgconnect.api.config;

import com.pgconnect.api.entity.User;
import com.pgconnect.api.entity.enums.Role;
import com.pgconnect.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class DemoDataConfig {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner seedDemoUsers() {
        return args -> {
            upsertDemoUser("Demo Owner", "owner@pgconnect.com", "+91 98765 43210", Role.OWNER);
            upsertDemoUser("Demo Tenant", "tenant@pgconnect.com", "+91 87654 32109", Role.STUDENT);
        };
    }

    private void upsertDemoUser(String name, String email, String phone, Role role) {
        User user = userRepository.findByEmail(email)
                .orElseGet(User::new);

        user.setFullName(name);
        user.setEmail(email);
        user.setPhone(phone);
        user.setRole(role);
        user.setPassword(passwordEncoder.encode("password"));

        userRepository.save(user);
    }
}
