package com.ecoloop.nexus.admin;

import com.ecoloop.nexus.citizen.CitizenRepository;
import com.ecoloop.nexus.citizen.CitizenResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

/**
 * Admin view of registered citizens. Read-only.
 * Secured by the /api/admin/** ADMIN role rule in SecurityConfig.
 */
@RestController
@RequestMapping("/api/admin/citizens")
@CrossOrigin(origins = "*")
public class AdminCitizenController {

    private final CitizenRepository citizenRepository;

    public AdminCitizenController(CitizenRepository citizenRepository) {
        this.citizenRepository = citizenRepository;
    }

    @GetMapping
    public ResponseEntity<List<CitizenResponse>> getAllCitizens() {
        List<CitizenResponse> result = citizenRepository.findAll()
                .stream()
                .map(CitizenResponse::fromEntity)
                .toList();
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<CitizenResponse> getCitizen(@PathVariable Integer id) {
        return citizenRepository.findById(id)
                .map(CitizenResponse::fromEntity)
                .map(ResponseEntity::ok)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Citizen not found"));
    }
}
