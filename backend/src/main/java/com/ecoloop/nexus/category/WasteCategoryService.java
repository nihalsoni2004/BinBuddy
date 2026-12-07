package com.ecoloop.nexus.category;

import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;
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
public class WasteCategoryService {

    private final WasteCategoryRepository categoryRepo;

    public WasteCategoryService(WasteCategoryRepository categoryRepo) {
        this.categoryRepo = categoryRepo;
    }

    /** Get all categories */
    public List<WasteCategory> getAllCategories() {
        return categoryRepo.findAll();
    }

    /** Get one category by id */
    public Optional<WasteCategory> getCategoryById(Long id) {
        return categoryRepo.findById(id);
    }

    /** Create a new category from DTO — checks for duplicate name */
    public WasteCategory createCategory(CategoryRequest request) {
        if (categoryRepo.existsByName(request.getName())) {
            throw new IllegalArgumentException(
                "Category with name '" + request.getName() + "' already exists"
            );
        }

        WasteCategory category = new WasteCategory();
        category.setName(request.getName());
        category.setDescription(request.getDescription());
        category.setPricePerKg(request.getPricePerKg());
        category.setActive(true);  // always active on creation
        return categoryRepo.save(category);
    }

    /** Update an existing category from DTO */
    public Optional<WasteCategory> updateCategory(Long id, CategoryRequest request) {
        return categoryRepo.findById(id).map(existing -> {
            existing.setName(request.getName());
            existing.setDescription(request.getDescription());
            existing.setPricePerKg(request.getPricePerKg());
            return categoryRepo.save(existing);
        });
    }

    /** Soft-delete — sets active = false */
    public Optional<WasteCategory> softDeleteCategory(Long id) {
        return categoryRepo.findById(id).map(cat -> {
            cat.setActive(false);
            return categoryRepo.save(cat);
        });
    }
}