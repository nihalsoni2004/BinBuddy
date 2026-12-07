package com.ecoloop.nexus.category;

import java.math.BigDecimal;

public class CategoryResponse {

    private Long id;
    private String name;
    private String description;
    private BigDecimal pricePerKg;
    private boolean active;

    // Static factory method — converts Entity to Response DTO
    public static CategoryResponse fromEntity(WasteCategory entity) {
        CategoryResponse res = new CategoryResponse();
        res.id = entity.getId();
        res.name = entity.getName();
        res.description = entity.getDescription();
        res.pricePerKg = entity.getPricePerKg();
        res.active = entity.isActive();
        return res;
    }

    // ---- getters ----
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getDescription() { return description; }
    public BigDecimal getPricePerKg() { return pricePerKg; }
    public boolean isActive() { return active; }
}