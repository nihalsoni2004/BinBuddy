package com.ecoloop.nexus.payment;

import com.ecoloop.nexus.booking.Booking;
import com.ecoloop.nexus.booking.BookingRepository;
import com.ecoloop.nexus.citizen.Citizen;
import com.ecoloop.nexus.citizen.CitizenRepository;
import com.ecoloop.nexus.common.BookingStatus;
import com.ecoloop.nexus.vendor.Vendor;
import com.ecoloop.nexus.vendor.VendorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.stream.Collectors;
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
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private CitizenRepository citizenRepository;

    @Autowired
    private VendorRepository vendorRepository;

    // ── MAKE PAYMENT (simulated) ─────────────────────────────────────────────
    public Payment makePayment(String citizenEmail, Long bookingId,
                               Payment.PaymentMethod method) {
        Citizen citizen = citizenRepository.findByEmail(citizenEmail)
                .orElseThrow(() -> new RuntimeException("Citizen not found"));

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        // Make sure this booking belongs to the logged-in citizen
        if (!booking.getCitizen().getCitizenId().equals(citizen.getCitizenId())) {
            throw new RuntimeException("This booking does not belong to you");
        }

        // A pickup can only be paid for once it has actually been collected.
        // Paying for a PENDING job would let a citizen be charged for work no
        // vendor has done yet.
        if (booking.getStatus() != BookingStatus.COMPLETED) {
            throw new RuntimeException("Only completed pickups can be paid for");
        }

        // Make sure it isn't already paid
        if (paymentRepository.existsByBooking_BookingId(bookingId)) {
            throw new RuntimeException("This booking has already been paid for");
        }

        if (method == null) {
            throw new RuntimeException("A payment method (UPI, CARD or CASH) is required");
        }

        // Calculate amount: pricePerKg × quantityKg
        BigDecimal amount = booking.getCategory()
                .getPricePerKg()
                .multiply(booking.getQuantityKg());

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setAmount(amount);
        payment.setPaymentMethod(method);
        payment.setTransactionId(generateFakeTransactionId());
        payment.setStatus(Payment.PaymentStatus.SUCCESS); // simulated — always succeeds

        return paymentRepository.save(payment);
    }

    // ── PAYMENT HISTORY (citizen) ─────────────────────────────────────────────
    public List<PaymentResponse> getMyPayments(String citizenEmail) {
        Citizen citizen = citizenRepository.findByEmail(citizenEmail)
                .orElseThrow(() -> new RuntimeException("Citizen not found"));

        return paymentRepository
                .findByBooking_Citizen_CitizenIdOrderByPaidAtDesc(citizen.getCitizenId())
                .stream()
                .map(PaymentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    // ── ALL TRANSACTIONS (admin) ──────────────────────────────────────────────
    // Called from ReportsController, which lives under /api/admin/** and is
    // therefore role-gated to ADMIN by SecurityConfig.
    public List<PaymentResponse> getAllPayments() {
        return paymentRepository.findAllByOrderByPaidAtDesc()
                .stream()
                .map(PaymentResponse::fromEntity)
                .collect(Collectors.toList());
    }

    // ── VENDOR EARNINGS ───────────────────────────────────────────────────────
    // Ownership is enforced here the same way VendorService.assertOwnership does:
    // the vendorId from the URL is only honoured if it belongs to the caller's
    // JWT identity. A vendor cannot read another vendor's earnings.
    public VendorEarningsResponse getVendorEarnings(Long vendorId, String authenticatedEmail) {
        Vendor vendor = vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Vendor not found"));

        if (authenticatedEmail == null
                || !vendor.getEmail().equalsIgnoreCase(authenticatedEmail)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "You can only view your own earnings");
        }

        // Index this vendor's payments by bookingId for a quick lookup.
        Map<Long, Payment> paidByBooking = new HashMap<>();
        for (Payment p : paymentRepository.findByBooking_VendorId(vendorId)) {
            if (p.getBooking() != null) {
                paidByBooking.put(p.getBooking().getBookingId(), p);
            }
        }

        List<VendorEarningsResponse.Job> jobs = new java.util.ArrayList<>();
        BigDecimal totalEarned = BigDecimal.ZERO;
        int paidCount = 0;

        // A vendor earns from the jobs they have completed. Each completed job
        // is either paid (counts toward earnings) or still awaiting payment.
        List<Booking> completed = bookingRepository.findByVendorIdAndStatus(
                vendorId, BookingStatus.COMPLETED);

        for (Booking b : completed) {
            BigDecimal amount = b.getCategory().getPricePerKg()
                    .multiply(b.getQuantityKg());
            Payment p = paidByBooking.get(b.getBookingId());
            boolean paid = p != null;
            if (paid) {
                paidCount++;
                totalEarned = totalEarned.add(p.getAmount());
            }
            jobs.add(new VendorEarningsResponse.Job(
                    b.getBookingId(),
                    b.getCategory().getName(),
                    b.getQuantityKg(),
                    paid ? p.getAmount() : amount,
                    paid,
                    paid && p.getPaymentMethod() != null ? p.getPaymentMethod().name() : null,
                    paid ? p.getTransactionId() : null,
                    paid ? p.getPaidAt() : null
            ));
        }

        int unpaidCount = completed.size() - paidCount;
        return new VendorEarningsResponse(
                totalEarned, paidCount, unpaidCount, completed.size(), jobs);
    }

    // ── HELPER: Generate a fake transaction ID ────────────────────────────────
    private String generateFakeTransactionId() {
        long randomNumber = 1_000_000_000L + new Random().nextInt(900_000_000);
        return "TXN" + randomNumber;
    }
}