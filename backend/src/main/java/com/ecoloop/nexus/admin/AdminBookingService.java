package com.ecoloop.nexus.admin;

import com.ecoloop.nexus.booking.BookingResponse;
import com.ecoloop.nexus.booking.Booking;
import com.ecoloop.nexus.booking.BookingRepository;
import com.ecoloop.nexus.vendor.Vendor;
import com.ecoloop.nexus.vendor.VendorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import org.springframework.transaction.annotation.Transactional;

/**
 * Admin-side booking management.
 * Lets an administrator view all bookings and assign an active vendor
 * to a booking. Assignment sets the vendorId but leaves the status at
 * PENDING — the vendor themselves confirms the job (PENDING -> CONFIRMED)
 * via their own state machine.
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
public class AdminBookingService {

    private final BookingRepository bookingRepository;
    private final VendorRepository vendorRepository;

    public AdminBookingService(BookingRepository bookingRepository,
                               VendorRepository vendorRepository) {
        this.bookingRepository = bookingRepository;
        this.vendorRepository = vendorRepository;
    }

    /** List every booking so the admin can see what needs assigning. */
    public List<BookingResponse> getAllBookings() {
        return bookingRepository.findAll().stream()
                .map(BookingResponse::fromEntity)
                .toList();
    }

    /**
     * Assign an active vendor to a booking.
     * - Vendor must exist and be active (can't assign work to a suspended vendor).
     * - Booking must exist.
     * - Status stays PENDING; the vendor confirms it later.
     */
    public Booking assignVendor(Long bookingId, Long vendorId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found with id " + bookingId));

        Vendor vendor = vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Vendor not found with id " + vendorId));

        if (!vendor.isActive()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Cannot assign a suspended/inactive vendor. Activate them first.");
        }

        booking.setVendorId(vendorId);
        // status intentionally left as-is (PENDING) — vendor confirms the job
        return bookingRepository.save(booking);
    }
}
