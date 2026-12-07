package com.ecoloop.nexus.booking;

import com.ecoloop.nexus.common.BookingStatus;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

/**
 * Flat, safe response shape for a booking.
 * Avoids exposing the raw JPA entity (which pulls in Hibernate proxies,
 * lazy associations, and sensitive fields like the citizen's password).
 * Relationships are flattened to just the names/ids the client needs.
 */
public class BookingResponse {

    private Long bookingId;
    private BookingStatus status;
    private LocalDate pickupDate;
    private String timeSlot;
    private BigDecimal quantityKg;

    private Long citizenId;
    private String citizenName;

    /*
     * Citizen contact details.
     *
     * The vendor physically has to reach the customer's door, so they need the
     * address and a phone number. These are only reachable through endpoints
     * scoped to the owner of the data:
     *   - the citizen's own bookings (/bookings/my)
     *   - the vendor the booking is assigned to (/vendors/{id}/requests, which
     *     verifies ownership against the JWT — see VendorService.assertOwnership)
     *   - admin endpoints, which are role-gated in SecurityConfig
     *
     * Password is never included; it is not on this DTO at all, which is
     * exactly why the booking APIs return this instead of the raw entity.
     */
    private String citizenMobile;
    private String citizenAddress;

    private Long categoryId;
    private String categoryName;

    private Long vendorId;

    private LocalDateTime createdAt;

    /** Build a BookingResponse from a Booking entity. */
    public static BookingResponse fromEntity(Booking b) {
        BookingResponse r = new BookingResponse();
        r.bookingId = b.getBookingId();
        r.status = b.getStatus();
        r.pickupDate = b.getPickupDate();
        r.timeSlot = b.getTimeSlot() != null ? b.getTimeSlot().name() : null;
        r.quantityKg = b.getQuantityKg();

        if (b.getCitizen() != null) {
            r.citizenId = b.getCitizen().getCitizenId() != null
                    ? b.getCitizen().getCitizenId().longValue() : null;
            r.citizenName = b.getCitizen().getName();
            r.citizenMobile = b.getCitizen().getMobile();
            r.citizenAddress = b.getCitizen().getAddress();
        }
        if (b.getCategory() != null) {
            r.categoryId = b.getCategory().getId();
            r.categoryName = b.getCategory().getName();
        }
        r.vendorId = b.getVendorId();
        r.createdAt = b.getCreatedAt();
        return r;
    }

    // Getters (Jackson serializes these)
    public Long getBookingId() { return bookingId; }
    public BookingStatus getStatus() { return status; }
    public LocalDate getPickupDate() { return pickupDate; }
    public String getTimeSlot() { return timeSlot; }
    public BigDecimal getQuantityKg() { return quantityKg; }
    public Long getCitizenId() { return citizenId; }
    public String getCitizenName() { return citizenName; }
    public String getCitizenMobile() { return citizenMobile; }
    public String getCitizenAddress() { return citizenAddress; }
    public Long getCategoryId() { return categoryId; }
    public String getCategoryName() { return categoryName; }
    public Long getVendorId() { return vendorId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
