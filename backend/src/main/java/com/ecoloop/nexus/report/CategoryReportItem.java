package com.ecoloop.nexus.report;

import com.ecoloop.nexus.category.WasteCategory;
import java.math.BigDecimal;

/**
 * Response DTO for one row in the per-category breakdown report.
 * Extends the basic category data with a computed price tier.
 */
public class CategoryReportItem {

    private Long id;
    private String name;
    private BigDecimal pricePerKg;
    private boolean active;
    private String priceTier;  // HIGH, MEDIUM, or LOW

    // Factory method — converts an Entity + computed tier into this DTO
    public static CategoryReportItem from(WasteCategory entity, String priceTier) {
        CategoryReportItem item = new CategoryReportItem();
        item.id = entity.getId();
        item.name = entity.getName();
        item.pricePerKg = entity.getPricePerKg();
        item.active = entity.isActive();
        item.priceTier = priceTier;
        return item;
    }

    // ---- getters ----
    public Long getId() { return id; }
    public String getName() { return name; }
    public BigDecimal getPricePerKg() { return pricePerKg; }
    public boolean isActive() { return active; }
    public String getPriceTier() { return priceTier; }
}