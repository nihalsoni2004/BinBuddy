package com.ecoloop.nexus.payment;

import com.ecoloop.nexus.booking.Booking;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * Flat, safe response shape for a payment.
 *
 * Like BookingResponse, this exists so the API never serialises the raw JPA
 * entity. Payment.booking is a LAZY OneToOne; returning the entity directly
 * would drag a Hibernate proxy (and through it the citizen's password hash)
 * into the JSON. This DTO flattens the few fields each screen actually needs:
 * the citizen payment history, the admin transaction report and the vendor
 * earnings view all read from this same shape.
 */
public class PaymentResponse {

    private Long paymentId;
    private Long bookingId;
    private String citizenName;
    private String categoryName;
    private BigDecimal amount;
    private String method;          // UPI | CARD | CASH
    private String transactionId;
    private String status;          // SUCCESS | FAILED
    private Long vendorId;          // which vendor collected this booking (may be null)
    private LocalDateTime paidAt;

    public static PaymentResponse fromEntity(Payment p) {
        PaymentResponse r = new PaymentResponse();
        r.paymentId = p.getPaymentId();
        r.amount = p.getAmount();
        r.method = p.getPaymentMethod() != null ? p.getPaymentMethod().name() : null;
        r.transactionId = p.getTransactionId();
        r.status = p.getStatus() != null ? p.getStatus().name() : null;
        r.paidAt = p.getPaidAt();

        Booking b = p.getBooking();
        if (b != null) {
            r.bookingId = b.getBookingId();
            r.vendorId = b.getVendorId();
            if (b.getCitizen() != null) r.citizenName = b.getCitizen().getName();
            if (b.getCategory() != null) r.categoryName = b.getCategory().getName();
        }
        return r;
    }

    // Getters (Jackson serialises these)
    public Long getPaymentId() { return paymentId; }
    public Long getBookingId() { return bookingId; }
    public String getCitizenName() { return citizenName; }
    public String getCategoryName() { return categoryName; }
    public BigDecimal getAmount() { return amount; }
    public String getMethod() { return method; }
    public String getTransactionId() { return transactionId; }
    public String getStatus() { return status; }
    public Long getVendorId() { return vendorId; }
    public LocalDateTime getPaidAt() { return paidAt; }
}
