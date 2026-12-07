package com.ecoloop.nexus.report;

import java.math.BigDecimal;

/**
 * Response DTO for the high-level admin dashboard summary.
 * Aggregates data across all waste categories.
 */
public class CategorySummaryResponse {

    private long totalCategories;
    private long activeCategories;
    private long inactiveCategories;
    private BigDecimal averagePricePerKg;
    private String highestPricedCategory;
    private String lowestPricedCategory;
    private BigDecimal highestPrice;
    private BigDecimal lowestPrice;

    // ---- getters and setters ----
    public long getTotalCategories() { return totalCategories; }
    public void setTotalCategories(long totalCategories) { this.totalCategories = totalCategories; }

    public long getActiveCategories() { return activeCategories; }
    public void setActiveCategories(long activeCategories) { this.activeCategories = activeCategories; }

    public long getInactiveCategories() { return inactiveCategories; }
    public void setInactiveCategories(long inactiveCategories) { this.inactiveCategories = inactiveCategories; }

    public BigDecimal getAveragePricePerKg() { return averagePricePerKg; }
    public void setAveragePricePerKg(BigDecimal averagePricePerKg) { this.averagePricePerKg = averagePricePerKg; }

    public String getHighestPricedCategory() { return highestPricedCategory; }
    public void setHighestPricedCategory(String highestPricedCategory) { this.highestPricedCategory = highestPricedCategory; }

    public String getLowestPricedCategory() { return lowestPricedCategory; }
    public void setLowestPricedCategory(String lowestPricedCategory) { this.lowestPricedCategory = lowestPricedCategory; }

    public BigDecimal getHighestPrice() { return highestPrice; }
    public void setHighestPrice(BigDecimal highestPrice) { this.highestPrice = highestPrice; }

    public BigDecimal getLowestPrice() { return lowestPrice; }
    public void setLowestPrice(BigDecimal lowestPrice) { this.lowestPrice = lowestPrice; }
}