package com.ecoloop.nexus.vendor;

import com.ecoloop.nexus.booking.BookingResponse;
import com.ecoloop.nexus.booking.Booking;
import com.ecoloop.nexus.common.BookingStatus;
import com.ecoloop.nexus.vendor.dto.VendorLoginRequest;
import com.ecoloop.nexus.vendor.dto.VendorRegisterRequest;
import com.ecoloop.nexus.vendor.dto.StatusUpdateRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vendors")
@CrossOrigin(origins = "http://localhost:3000")
public class VendorController {
	private final VendorService vendorService;

    public VendorController(VendorService vendorService) {
        this.vendorService = vendorService;
    }

    // POST /api/vendors/register
    @PostMapping("/register")
    public ResponseEntity<Vendor> register(@Valid @RequestBody VendorRegisterRequest req) {
        Vendor saved = vendorService.register(req);
        saved.setPassword(null); // never send password back
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // POST /api/vendors/login
    @PostMapping("/login")
    public ResponseEntity<Map<String, Object>> login(
            @Valid @RequestBody VendorLoginRequest req) {
        return ResponseEntity.ok(vendorService.login(req));
    }
    /*
     * NOTE ON THE assertOwnership CALLS BELOW
     * Each of these routes takes vendorId from the URL. Authentication alone
     * only proves the caller is *a* logged-in user, not that they are *this*
     * vendor — so without an explicit check any vendor could read or modify
     * another vendor's data by editing the number in the URL. The assertion
     * compares the path id against the identity in the JWT.
     * Authentication#getName() is the token subject, which JwtUtil sets to the
     * user's email.
     */

    // GET /api/vendors/{vendorId}/requests
    // Optional ?status=PENDING filter
    @GetMapping("/{vendorId}/requests")
    public ResponseEntity<List<BookingResponse>> getRequests(
            @PathVariable Long vendorId,
            @RequestParam(required = false) BookingStatus status,
            Authentication authentication) {
        vendorService.assertOwnership(vendorId, authentication.getName());

        List<BookingResponse> result = (status != null)
                ? vendorService.getMyRequestsByStatus(vendorId, status)
                : vendorService.getMyRequests(vendorId);
        return ResponseEntity.ok(result);
    }

    // PUT /api/vendors/{vendorId}/requests/{bookingId}/status
    @PutMapping("/{vendorId}/requests/{bookingId}/status")
    public ResponseEntity<BookingResponse> updateStatus(    // was ResponseEntity<Booking>
            @PathVariable Long vendorId,
            @PathVariable Long bookingId,
            @Valid @RequestBody StatusUpdateRequest req,
            Authentication authentication) {
        vendorService.assertOwnership(vendorId, authentication.getName());

       BookingResponse updated = vendorService.updateBookingStatus(bookingId, vendorId, req);  // was Booking updated
        return ResponseEntity.ok(updated);
    }
 // GET /api/vendors/{vendorId}/profile
    @GetMapping("/{vendorId}/profile")
    public ResponseEntity<Vendor> getProfile(@PathVariable Long vendorId,
                                             Authentication authentication) {
        vendorService.assertOwnership(vendorId, authentication.getName());

        Vendor vendor = vendorService.getProfile(vendorId);
        vendor.setPassword(null); // never send password back
        return ResponseEntity.ok(vendor);
    }
}
