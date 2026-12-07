package com.ecoloop.nexus.report;

import com.ecoloop.nexus.category.WasteCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.math.BigDecimal;

/**
 * Custom repository for report-specific queries.
 * Uses JPQL aggregation (AVG, MIN, MAX, COUNT) directly on the WasteCategory entity.
 */
public interface CategoryReportRepository extends JpaRepository<WasteCategory, Long> {

    /** Count total categories (active + inactive). */
    @Query("SELECT COUNT(c) FROM WasteCategory c")
    long countAll();

    /** Count categories filtered by active flag. */
    @Query("SELECT COUNT(c) FROM WasteCategory c WHERE c.active = :active")
    long countByActive(boolean active);

    /** Average price per kg — considers only active categories for meaningful stats. */
    @Query("SELECT AVG(c.pricePerKg) FROM WasteCategory c WHERE c.active = true")
    BigDecimal averagePricePerKg();

    /** Max price among active categories. */
    @Query("SELECT MAX(c.pricePerKg) FROM WasteCategory c WHERE c.active = true")
    BigDecimal maxPricePerKg();

    /** Min price among active categories. */
    @Query("SELECT MIN(c.pricePerKg) FROM WasteCategory c WHERE c.active = true")
    BigDecimal minPricePerKg();

    /** Find the category name that has the given price (for max/min lookups). */
    @Query("SELECT c.name FROM WasteCategory c WHERE c.pricePerKg = :price AND c.active = true")
    String findNameByPrice(BigDecimal price);
}