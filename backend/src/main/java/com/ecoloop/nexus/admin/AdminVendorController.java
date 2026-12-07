package com.ecoloop.nexus.admin;

import com.ecoloop.nexus.vendor.Vendor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Admin endpoints for managing vendors (FR-18).
 * All routes live under /api/admin/** and are therefore protected by
 * hasRole("ADMIN") in SecurityConfig — only administrators can approve vendors.
 */
@RestController
@RequestMapping("/api/admin/vendors")
public class AdminVendorController {

    private final AdminVendorService adminVendorService;

    public AdminVendorController(AdminVendorService adminVendorService) {
        this.adminVendorService = adminVendorService;
    }

    /** GET /api/admin/vendors — list all vendors. */
    @GetMapping
    public ResponseEntity<List<Vendor>> getAllVendors() {
        return ResponseEntity.ok(adminVendorService.getAllVendors());
    }

    /** PUT /api/admin/vendors/{id}/activate — approve a vendor. */
    @PutMapping("/{id}/activate")
    public ResponseEntity<Map<String, Object>> activate(@PathVariable Long id) {
        Vendor vendor = adminVendorService.activateVendor(id);
        return ResponseEntity.ok(Map.of(
                "message", "Vendor '" + vendor.getBusinessName() + "' activated",
                "vendorId", vendor.getId(),
                "active", vendor.isActive()));
    }

    /** PUT /api/admin/vendors/{id}/suspend — suspend a vendor. */
    @PutMapping("/{id}/suspend")
    public ResponseEntity<Map<String, Object>> suspend(@PathVariable Long id) {
        Vendor vendor = adminVendorService.suspendVendor(id);
        return ResponseEntity.ok(Map.of(
                "message", "Vendor '" + vendor.getBusinessName() + "' suspended",
                "vendorId", vendor.getId(),
                "active", vendor.isActive()));
    }
}
