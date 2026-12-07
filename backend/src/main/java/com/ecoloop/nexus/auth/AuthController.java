package com.ecoloop.nexus.auth;

import com.ecoloop.nexus.admin.Admin;
import com.ecoloop.nexus.admin.AdminRepository;
import com.ecoloop.nexus.citizen.Citizen;
import com.ecoloop.nexus.citizen.CitizenRepository;
import com.ecoloop.nexus.common.security.JwtUtil;
import com.ecoloop.nexus.vendor.Vendor;
import com.ecoloop.nexus.vendor.VendorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "*")
public class AuthController {

    private final CitizenRepository citizenRepository;
    private final VendorRepository vendorRepository;
    private final AdminRepository adminRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthController(CitizenRepository citizenRepository,
                          VendorRepository vendorRepository,
                          AdminRepository adminRepository,
                          PasswordEncoder passwordEncoder,
                          JwtUtil jwtUtil) {
        this.citizenRepository = citizenRepository;
        this.vendorRepository = vendorRepository;
        this.adminRepository = adminRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(@RequestBody Map<String, String> body) {
        String email = body.get("email");
        String password = body.get("password");

        if (email == null || password == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Email and password are required");
        }

        var citizenOpt = citizenRepository.findByEmail(email);
        if (citizenOpt.isPresent()
                && passwordEncoder.matches(password, citizenOpt.get().getPassword())) {
            Citizen c = citizenOpt.get();
            Map<String, Object> res = new HashMap<>();
            res.put("token", jwtUtil.generateToken(c.getEmail(), "CITIZEN"));
            res.put("role", "CITIZEN");
            res.put("name", c.getName());
            res.put("citizenId", c.getCitizenId());
            res.put("email", c.getEmail());
            return ResponseEntity.ok(res);
        }

        var vendorOpt = vendorRepository.findByEmail(email);
        if (vendorOpt.isPresent()
                && passwordEncoder.matches(password, vendorOpt.get().getPassword())) {
            Vendor v = vendorOpt.get();
            if (!v.isActive()) {
                throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                        "Account not yet activated. Please wait for admin approval.");
            }
            Map<String, Object> res = new HashMap<>();
            res.put("token", jwtUtil.generateToken(v.getEmail(), "VENDOR"));
            res.put("role", "VENDOR");
            res.put("name", v.getBusinessName());
            res.put("vendorId", v.getId());
            res.put("email", v.getEmail());
            return ResponseEntity.ok(res);
        }

        var adminOpt = adminRepository.findByEmail(email);
        if (adminOpt.isPresent()
                && passwordEncoder.matches(password, adminOpt.get().getPassword())) {
            Admin a = adminOpt.get();
            Map<String, Object> res = new HashMap<>();
            res.put("token", jwtUtil.generateToken(a.getEmail(), a.getRole()));
            res.put("role", a.getRole());
            res.put("name", a.getName());
            res.put("adminId", a.getAdminId());
            res.put("email", a.getEmail());
            return ResponseEntity.ok(res);
        }

        throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                "Invalid email or password");
    }
}
