package com.ecoloop.nexus.admin;

import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements CommandLineRunner {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminSeeder(AdminRepository adminRepository, PasswordEncoder passwordEncoder) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        String defaultEmail = "admin@ecoloop.com";
        if (!adminRepository.existsByEmail(defaultEmail)) {
            Admin admin = new Admin(
                    "System Admin",
                    defaultEmail,
                    passwordEncoder.encode("admin123")
            );
            adminRepository.save(admin);
            System.out.println(">>> Seeded default admin: " + defaultEmail + " / admin123");
        }
    }
}