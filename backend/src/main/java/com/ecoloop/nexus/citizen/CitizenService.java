package com.ecoloop.nexus.citizen;

import com.ecoloop.nexus.common.security.JwtUtil;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;
import org.springframework.transaction.annotation.Transactional;

/**
 * Transaction boundary note:
 * @Transactional at class level makes every public method run in one
 * transaction. It matters here because these methods read an entity, change
 * it, and save it — without a boundary each step is its own transaction, so a
 * failure partway through can leave the change half-applied. It also means a
 * thrown ResponseStatusException rolls the whole operation back rather than
 * committing partial work.
 */
@Service
@Transactional
public class CitizenService {

    @Autowired
    private CitizenRepository citizenRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    // ── REGISTER ────────────────────────────────────────────────────────────
    public Citizen register(RegisterRequest req) {
        if (citizenRepository.existsByEmail(req.getEmail())) {
            throw new RuntimeException("Email already registered: " + req.getEmail());
        }

        Citizen citizen = new Citizen();
        citizen.setName(req.getName());
        citizen.setEmail(req.getEmail());
        citizen.setPassword(passwordEncoder.encode(req.getPassword()));
        citizen.setMobile(req.getMobile());
        citizen.setAddress(req.getAddress());

        return citizenRepository.save(citizen);
    }

    // ── LOGIN ────────────────────────────────────────────────────────────────
    public Map<String, String> login(LoginRequest req) {
        Citizen citizen = citizenRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(req.getPassword(), citizen.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        String token = jwtUtil.generateToken(citizen.getEmail(), "CITIZEN");

        return Map.of(
                "token", token,
                "citizenId", String.valueOf(citizen.getCitizenId()),
                "name", citizen.getName(),
                "email", citizen.getEmail(),
                "role", "CITIZEN"
        );
    }

    // ── GET PROFILE ──────────────────────────────────────────────────────────
    public Citizen getProfile(String email) {
        return citizenRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Citizen not found"));
    }

    // ── UPDATE PROFILE ───────────────────────────────────────────────────────
    public Citizen updateProfile(String email, UpdateProfileRequest req) {
        Citizen citizen = getProfile(email);
        if (req.getName()    != null) citizen.setName(req.getName());
        if (req.getMobile()  != null) citizen.setMobile(req.getMobile());
        if (req.getAddress() != null) citizen.setAddress(req.getAddress());
        return citizenRepository.save(citizen);
    }
}

// ── RegisterRequest ──────────────────────────────────────────────────────────
class RegisterRequest {
    @NotBlank(message = "Name is required")
    private String name;

    @Email(message = "Valid email is required")
    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 6, message = "Password must be at least 6 characters")
    private String password;

    private String mobile;
    private String address;

    public String getName()     { return name; }
    public String getEmail()    { return email; }
    public String getPassword() { return password; }
    public String getMobile()   { return mobile; }
    public String getAddress()  { return address; }

    public void setName(String name)         { this.name = name; }
    public void setEmail(String email)       { this.email = email; }
    public void setPassword(String password) { this.password = password; }
    public void setMobile(String mobile)     { this.mobile = mobile; }
    public void setAddress(String address)   { this.address = address; }
}

// ── LoginRequest ─────────────────────────────────────────────────────────────
class LoginRequest {
    @Email
    @NotBlank
    private String email;

    @NotBlank
    private String password;

    public String getEmail()    { return email; }
    public String getPassword() { return password; }

    public void setEmail(String email)       { this.email = email; }
    public void setPassword(String password) { this.password = password; }
}

// ── UpdateProfileRequest ─────────────────────────────────────────────────────
class UpdateProfileRequest {
    private String name;
    private String mobile;
    private String address;

    public String getName()    { return name; }
    public String getMobile()  { return mobile; }
    public String getAddress() { return address; }

    public void setName(String name)       { this.name = name; }
    public void setMobile(String mobile)   { this.mobile = mobile; }
    public void setAddress(String address) { this.address = address; }
}