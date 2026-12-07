package com.ecoloop.nexus.admin;

import com.ecoloop.nexus.booking.BookingResponse;
import com.ecoloop.nexus.booking.Booking;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Admin endpoints for managing bookings.
 * Lives under /api/admin/** so it is protected by hasRole("ADMIN").
 */
@RestController
@RequestMapping("/api/admin/bookings")
public class AdminBookingController {

    private final AdminBookingService adminBookingService;

    public AdminBookingController(AdminBookingService adminBookingService) {
        this.adminBookingService = adminBookingService;
    }

    /** GET /api/admin/bookings — list all bookings. */
    @GetMapping
    public ResponseEntity<List<BookingResponse>> getAllBookings() {
        return ResponseEntity.ok(adminBookingService.getAllBookings());
    }

    /** PUT /api/admin/bookings/{bookingId}/assign/{vendorId} — assign a vendor. */
    @PutMapping("/{bookingId}/assign/{vendorId}")
    public ResponseEntity<Map<String, Object>> assignVendor(
            @PathVariable Long bookingId,
            @PathVariable Long vendorId) {
        Booking booking = adminBookingService.assignVendor(bookingId, vendorId);
        return ResponseEntity.ok(Map.of(
                "message", "Vendor assigned to booking",
                "bookingId", booking.getBookingId(),
                "vendorId", booking.getVendorId(),
                "status", booking.getStatus()));
    }
}
