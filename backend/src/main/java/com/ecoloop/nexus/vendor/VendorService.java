package com.ecoloop.nexus.vendor;

import com.ecoloop.nexus.booking.BookingResponse;
import com.ecoloop.nexus.common.security.JwtUtil;
import com.ecoloop.nexus.booking.Booking;
import com.ecoloop.nexus.booking.BookingRepository;
import com.ecoloop.nexus.common.BookingStatus;
import com.ecoloop.nexus.vendor.dto.VendorLoginRequest;
import com.ecoloop.nexus.vendor.dto.VendorRegisterRequest;
import com.ecoloop.nexus.vendor.dto.StatusUpdateRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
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
public class VendorService {
	private final VendorRepository vendorRepository;
    private final BookingRepository bookingRepository;
    private final JwtUtil jwtUtil;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public VendorService(VendorRepository vendorRepository,
                         BookingRepository bookingRepository,
                         JwtUtil jwtUtil) {
        this.vendorRepository = vendorRepository;
        this.bookingRepository = bookingRepository;
        this.jwtUtil = jwtUtil;
    }

    // --- Register ---
    public Vendor register(VendorRegisterRequest req) {
        if (vendorRepository.existsByEmail(req.getEmail())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Email already registered: " + req.getEmail());
        }
        Vendor vendor = new Vendor();
        vendor.setBusinessName(req.getBusinessName());
        vendor.setEmail(req.getEmail());
        vendor.setPassword(passwordEncoder.encode(req.getPassword()));
        vendor.setContactNumber(req.getContactNumber());
        vendor.setServiceArea(req.getServiceArea());
        vendor.setActive(false); // Admin must activate
        return vendorRepository.save(vendor);
    }

    // --- Login ---
    public Map<String, Object> login(VendorLoginRequest req) {
        Vendor vendor = vendorRepository.findByEmail(req.getEmail())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Invalid email or password"));

        if (!passwordEncoder.matches(req.getPassword(), vendor.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Invalid email or password");
        }
        if (!vendor.isActive()) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "Account not yet activated. Please wait for admin approval.");
        }
     // JWT token will be added here by Person 1's auth setup
        // For now return vendor info as confirmation
        String token = jwtUtil.generateToken(vendor.getEmail(), "VENDOR");

        return Map.of(
                "message", "Login successful",
                "token", token,
                "vendorId", vendor.getId(),
                "businessName", vendor.getBusinessName(),
                "email", vendor.getEmail(),
                "role", "VENDOR"
        );
    }

    /**
     * Verify the vendorId in the URL actually belongs to the logged-in vendor.
     *
     * WHY THIS EXISTS
     * Every vendor endpoint takes vendorId as a path variable
     * (/api/vendors/{vendorId}/requests). Before this check, nothing tied that
     * id to the caller — any authenticated user could change the number in the
     * URL and read another vendor's bookings, along with the customer details
     * attached to them. That is an IDOR (Insecure Direct Object Reference),
     * i.e. OWASP "Broken Access Control".
     *
     * The JWT's subject is the user's email, so the authenticated identity is
     * the one thing the caller cannot forge. We resolve the vendor from the
     * path id and require its email to match.
     *
     * Deliberately kept as an assertion rather than changing the URL to
     * /api/vendors/me/... — that would have been slightly cleaner, but it would
     * break every existing frontend call for no security gain.
     */
    public void assertOwnership(Long vendorId, String authenticatedEmail) {
        if (authenticatedEmail == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED,
                    "Authentication required");
        }
        Vendor vendor = vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Vendor not found"));

        if (!vendor.getEmail().equalsIgnoreCase(authenticatedEmail)) {
            // 403 not 404: the caller is authenticated, just not entitled.
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "You can only access your own vendor account");
        }
    }

    // --- Get all requests assigned to this vendor ---
    public List<BookingResponse> getMyRequests(Long vendorId) {
        vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Vendor not found"));
        return bookingRepository.findByVendorId(vendorId).stream()
                .map(BookingResponse::fromEntity)
                .toList();
    }

    // --- Get requests filtered by status ---
    // --- Get requests filtered by status ---
    public List<BookingResponse> getMyRequestsByStatus(Long vendorId, BookingStatus status) {
        return bookingRepository.findByVendorIdAndStatus(vendorId, status).stream()
                .map(BookingResponse::fromEntity)
                .toList();
    }
    // --- Update booking status (state machine) ---
    public BookingResponse updateBookingStatus(Long bookingId, Long vendorId,
                                       StatusUpdateRequest req) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Booking not found"));

        // Security: this booking must belong to this vendor
        if (!vendorId.equals(booking.getVendorId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "This booking is not assigned to you");
        }

        // State machine: only valid transitions allowed
        validateTransition(booking.getStatus(), req.getStatus());
        booking.setStatus(req.getStatus());
        Booking saved = bookingRepository.save(booking);
        return BookingResponse.fromEntity(saved);
    }
    
    
        
    // --- Profile ---
    public Vendor getProfile(Long vendorId) {
        return vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Vendor not found"));
    }

    // --- State machine validation ---
    private void validateTransition(BookingStatus current, BookingStatus next) {
        boolean valid = switch (current) {
            case PENDING    -> next == BookingStatus.CONFIRMED;
            case CONFIRMED  -> next == BookingStatus.IN_PROGRESS;
            case IN_PROGRESS -> next == BookingStatus.COMPLETED;
            default -> false;
        };
        if (!valid) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Invalid status transition: " + current + " → " + next);
        }
    }
}
