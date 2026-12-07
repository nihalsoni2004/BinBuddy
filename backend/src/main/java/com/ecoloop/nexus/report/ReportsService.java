package com.ecoloop.nexus.report;

import com.ecoloop.nexus.category.WasteCategory;
import com.ecoloop.nexus.category.WasteCategoryRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReportsService {

    private final CategoryReportRepository reportRepo;
    private final WasteCategoryRepository categoryRepo;

    public ReportsService(CategoryReportRepository reportRepo,
                          WasteCategoryRepository categoryRepo) {
        this.reportRepo = reportRepo;
        this.categoryRepo = categoryRepo;
    }

    /**
     * Builds the dashboard summary — one high-level object
     * aggregated from multiple JPQL queries.
     */
    public CategorySummaryResponse getSummary() {
        CategorySummaryResponse summary = new CategorySummaryResponse();

        summary.setTotalCategories(reportRepo.countAll());
        summary.setActiveCategories(reportRepo.countByActive(true));
        summary.setInactiveCategories(reportRepo.countByActive(false));

        BigDecimal avg = reportRepo.averagePricePerKg();
        summary.setAveragePricePerKg(
            avg == null ? BigDecimal.ZERO : avg.setScale(2, RoundingMode.HALF_UP)
        );

        BigDecimal maxPrice = reportRepo.maxPricePerKg();
        BigDecimal minPrice = reportRepo.minPricePerKg();

        summary.setHighestPrice(maxPrice);
        summary.setLowestPrice(minPrice);

        // Look up which categories hold those extreme prices
        summary.setHighestPricedCategory(
            maxPrice == null ? "N/A" : reportRepo.findNameByPrice(maxPrice)
        );
        summary.setLowestPricedCategory(
            minPrice == null ? "N/A" : reportRepo.findNameByPrice(minPrice)
        );

        return summary;
    }

    /**
     * Builds the per-category breakdown — computes price tier for each category
     * relative to the overall average.
     */
    public List<CategoryReportItem> getCategoryBreakdown() {
        BigDecimal avg = reportRepo.averagePricePerKg();
        if (avg == null) avg = BigDecimal.ZERO;

        BigDecimal average = avg;  // effectively-final for lambda

        return categoryRepo.findAll()
                .stream()
                .map(cat -> CategoryReportItem.from(cat, computeTier(cat, average)))
                .collect(Collectors.toList());
    }

    /**
     * Business rule: how a category's price compares to the average.
     * This is application-layer logic — it doesn't belong in the database.
     */
    private String computeTier(WasteCategory cat, BigDecimal avg) {
        if (cat.getPricePerKg() == null) return "UNKNOWN";
        int cmp = cat.getPricePerKg().compareTo(avg);
        if (cmp > 0) return "HIGH";
        if (cmp < 0) return "LOW";
        return "MEDIUM";
    }
}