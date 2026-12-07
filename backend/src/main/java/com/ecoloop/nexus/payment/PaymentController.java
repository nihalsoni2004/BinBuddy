package com.ecoloop.nexus.payment;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    // ── MAKE PAYMENT ─────────────────────────────────────────────────────────
    // Body: { "method": "UPI" | "CARD" | "CASH" }
    @PostMapping("/{bookingId}/pay")
    public ResponseEntity<?> makePayment(Authentication authentication,
                                         @PathVariable Long bookingId,
                                         @RequestBody(required = false) Map<String, String> body) {
        try {
            String email = authentication.getName();
            Payment.PaymentMethod method = parseMethod(body);
            Payment payment = paymentService.makePayment(email, bookingId, method);
            return ResponseEntity.ok(Map.of(
                "message", "Payment successful",
                "paymentId", payment.getPaymentId(),
                "transactionId", payment.getTransactionId(),
                "amount", payment.getAmount(),
                "method", payment.getPaymentMethod(),
                "status", payment.getStatus()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }

    // ── PAYMENT HISTORY (citizen's own) ───────────────────────────────────────
    @GetMapping("/my")
    public ResponseEntity<?> getMyPayments(Authentication authentication) {
        try {
            String email = authentication.getName();
            return ResponseEntity.ok(paymentService.getMyPayments(email));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of(
                "error", e.getMessage()
            ));
        }
    }

    // ── VENDOR EARNINGS ───────────────────────────────────────────────────────
    // Ownership is enforced inside the service against the JWT identity.
    @GetMapping("/vendor/{vendorId}/earnings")
    public ResponseEntity<?> getVendorEarnings(Authentication authentication,
                                               @PathVariable Long vendorId) {
        return ResponseEntity.ok(
                paymentService.getVendorEarnings(vendorId, authentication.getName()));
    }

    /** Turn the request body's method string into the enum, with a clear error. */
    private Payment.PaymentMethod parseMethod(Map<String, String> body) {
        String raw = body == null ? null : body.get("method");
        if (raw == null || raw.isBlank()) {
            throw new RuntimeException("A payment method (UPI, CARD or CASH) is required");
        }
        try {
            return Payment.PaymentMethod.valueOf(raw.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new RuntimeException("Invalid payment method: " + raw
                    + ". Use UPI, CARD or CASH.");
        }
    }
}