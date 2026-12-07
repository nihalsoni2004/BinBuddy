package com.ecoloop.nexus.report;

import com.ecoloop.nexus.payment.PaymentResponse;
import com.ecoloop.nexus.payment.PaymentService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/reports")
public class ReportsController {

    private final ReportsService reportsService;
    private final PaymentService paymentService;

    public ReportsController(ReportsService reportsService,
                            PaymentService paymentService) {
        this.reportsService = reportsService;
        this.paymentService = paymentService;
    }

    /**
     * GET /api/admin/reports/summary
     * High-level dashboard aggregated stats.
     */
    @GetMapping("/summary")
    public CategorySummaryResponse getSummary() {
        return reportsService.getSummary();
    }

    /**
     * GET /api/admin/reports/categories
     * Per-category breakdown with computed price tiers.
     */
    @GetMapping("/categories")
    public List<CategoryReportItem> getCategoryBreakdown() {
        return reportsService.getCategoryBreakdown();
    }

    /**
     * GET /api/admin/reports/transactions
     * Every payment in the system, newest first — the admin revenue record.
     * This route sits under /api/admin/** so SecurityConfig restricts it to
     * ROLE_ADMIN; the payment-reading logic itself lives in the payment module.
     */
    @GetMapping("/transactions")
    public List<PaymentResponse> getTransactions() {
        return paymentService.getAllPayments();
    }
}