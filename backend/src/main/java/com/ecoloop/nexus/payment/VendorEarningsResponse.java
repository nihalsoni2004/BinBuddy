package com.ecoloop.nexus.payment;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * The vendor's earnings view: a headline summary plus one row per completed job.
 *
 * "Earned" counts only jobs that have actually been paid — a completed pickup
 * that the citizen has not yet paid for is shown as unpaid and does NOT add to
 * the total. That mirrors the real world: the work is done, but the money has
 * not arrived.
 */
public class VendorEarningsResponse {

    private BigDecimal totalEarned;   // sum of amounts across PAID completed jobs
    private int paidCount;
    private int unpaidCount;
    private int completedCount;
    private List<Job> jobs;

    public VendorEarningsResponse(BigDecimal totalEarned, int paidCount,
                                  int unpaidCount, int completedCount, List<Job> jobs) {
        this.totalEarned = totalEarned;
        this.paidCount = paidCount;
        this.unpaidCount = unpaidCount;
        this.completedCount = completedCount;
        this.jobs = jobs;
    }

    public BigDecimal getTotalEarned() { return totalEarned; }
    public int getPaidCount() { return paidCount; }
    public int getUnpaidCount() { return unpaidCount; }
    public int getCompletedCount() { return completedCount; }
    public List<Job> getJobs() { return jobs; }

    /** One completed booking assigned to this vendor, with its payment state. */
    public static class Job {
        private Long bookingId;
        private String categoryName;
        private BigDecimal quantityKg;
        private BigDecimal amount;      // what was (or would be) charged
        private boolean paid;
        private String method;          // null if unpaid
        private String transactionId;   // null if unpaid
        private LocalDateTime paidAt;   // null if unpaid

        public Job(Long bookingId, String categoryName, BigDecimal quantityKg,
                   BigDecimal amount, boolean paid, String method,
                   String transactionId, LocalDateTime paidAt) {
            this.bookingId = bookingId;
            this.categoryName = categoryName;
            this.quantityKg = quantityKg;
            this.amount = amount;
            this.paid = paid;
            this.method = method;
            this.transactionId = transactionId;
            this.paidAt = paidAt;
        }

        public Long getBookingId() { return bookingId; }
        public String getCategoryName() { return categoryName; }
        public BigDecimal getQuantityKg() { return quantityKg; }
        public BigDecimal getAmount() { return amount; }
        public boolean isPaid() { return paid; }
        public String getMethod() { return method; }
        public String getTransactionId() { return transactionId; }
        public LocalDateTime getPaidAt() { return paidAt; }
    }
}
