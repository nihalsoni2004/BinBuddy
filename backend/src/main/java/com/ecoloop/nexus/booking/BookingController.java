package com.ecoloop.nexus.booking;

import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    // ── CREATE BOOKING ───────────────────────────────────────────────────────
    // @Valid is what actually triggers the constraints declared on
    // CreateBookingRequest. They were already written there, but without this
    // annotation Spring never ran them — so the API accepted a booking with a
    // null category, a date in the past, or a negative quantity. The frontend
    // blocked those, but anything calling the API directly did not.
    @PostMapping
    public ResponseEntity<?> createBooking(Authentication authentication,
                                           @Valid @RequestBody CreateBookingRequest req) {
        try {
            String email = authentication.getName();
            Booking booking = bookingService.createBooking(email, req);
            return ResponseEntity.ok(Map.of(
                "message", "Booking created successfully",
                "bookingId", booking.getBookingId(),
                "status", booking.getStatus(),
                "pickupDate", booking.getPickupDate(),
                "timeSlot", booking.getTimeSlot(),
                "quantityKg", booking.getQuantityKg()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }

    // ── LIST MY BOOKINGS ─────────────────────────────────────────────────────
    @GetMapping("/my")
    public ResponseEntity<?> getMyBookings(Authentication authentication) {
        try {
            String email = authentication.getName();
            // Mapping happens inside the service, within the transaction —
            // see BookingService.getMyBookingResponses.
            List<BookingResponse> bookings = bookingService.getMyBookingResponses(email);
            return ResponseEntity.ok(bookings);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }

    // ── CANCEL BOOKING ────────────────────────────────────────────────────────
    @PutMapping("/{bookingId}/cancel")
    public ResponseEntity<?> cancelBooking(Authentication authentication,
                                           @PathVariable Long bookingId) {
        try {
            String email = authentication.getName();
            Booking booking = bookingService.cancelBooking(email, bookingId);
            return ResponseEntity.ok(Map.of(
                "message", "Booking cancelled successfully",
                "bookingId", booking.getBookingId(),
                "status", booking.getStatus()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }
}