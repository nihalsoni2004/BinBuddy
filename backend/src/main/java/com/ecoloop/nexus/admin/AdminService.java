package com.ecoloop.nexus.admin;

import com.ecoloop.nexus.common.security.JwtUtil;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@Service
public class AdminService {

    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AdminService(AdminRepository adminRepository,
                        PasswordEncoder passwordEncoder,
                        JwtUtil jwtUtil) {
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    public Map<String, Object> login(String email, String rawPassword) {
        Optional<Admin> found = adminRepository.findByEmail(email);
        if (found.isEmpty()) {
            throw new RuntimeException("Invalid email or password");
        }
        Admin admin = found.get();
        if (!passwordEncoder.matches(rawPassword, admin.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }
        String token = jwtUtil.generateToken(admin.getEmail(), admin.getRole());

        Map<String, Object> response = new HashMap<>();
        response.put("token", token);
        response.put("adminId", admin.getAdminId());
        response.put("name", admin.getName());
        response.put("email", admin.getEmail());
        response.put("role", admin.getRole());
        return response;
    }
}