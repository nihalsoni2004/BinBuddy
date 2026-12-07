package com.ecoloop.nexus.admin;

import com.ecoloop.nexus.vendor.Vendor;
import com.ecoloop.nexus.vendor.VendorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import org.springframework.transaction.annotation.Transactional;

/**
 * Admin-side vendor management (FR-18).
 * Lets an administrator list vendors and approve (activate) or suspend them.
 * The vendor module enforces the is_active gate at login; this service owns
 * the endpoint that flips that flag.
 */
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
public class AdminVendorService {

    private final VendorRepository vendorRepository;

    public AdminVendorService(VendorRepository vendorRepository) {
        this.vendorRepository = vendorRepository;
    }

    /** List every vendor (so admin can see who is pending approval). */
    public List<Vendor> getAllVendors() {
        return vendorRepository.findAll();
    }

    /** Approve a vendor: set active = true so they can log in. */
    public Vendor activateVendor(Long vendorId) {
        Vendor vendor = findOrThrow(vendorId);
        vendor.setActive(true);
        return vendorRepository.save(vendor);
    }

    /** Suspend a vendor: set active = false so they can no longer log in. */
    public Vendor suspendVendor(Long vendorId) {
        Vendor vendor = findOrThrow(vendorId);
        vendor.setActive(false);
        return vendorRepository.save(vendor);
    }

    private Vendor findOrThrow(Long vendorId) {
        return vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Vendor not found with id " + vendorId));
    }
}
