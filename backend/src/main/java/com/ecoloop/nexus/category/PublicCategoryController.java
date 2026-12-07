package com.ecoloop.nexus.category;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.stream.Collectors;

/**
 * Public, read-only view of waste categories.
 * Citizens need this to populate the category dropdown when booking a pickup.
 * Only listing is exposed here — all create/update/delete stays behind
 * the admin-only /api/admin/categories endpoints.
 */
@RestController
@RequestMapping("/api/categories")
public class PublicCategoryController {

    private final WasteCategoryService categoryService;

    public PublicCategoryController(WasteCategoryService categoryService) {
        this.categoryService = categoryService;
    }

    /** GET /api/categories — list all active categories (read-only, public). */
    @GetMapping
    public List<CategoryResponse> getActiveCategories() {
        return categoryService.getAllCategories()
                .stream()
                .filter(WasteCategory::isActive)   // only show active ones to citizens
                .map(CategoryResponse::fromEntity)
                .collect(Collectors.toList());
    }
}
