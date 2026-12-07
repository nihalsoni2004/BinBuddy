package com.ecoloop.nexus.category;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin/categories")
public class WasteCategoryController {

    private final WasteCategoryService categoryService;

    public WasteCategoryController(WasteCategoryService categoryService) {
        this.categoryService = categoryService;
    }

    // GET /api/admin/categories — list all
    @GetMapping
    public List<CategoryResponse> getAll() {
        return categoryService.getAllCategories()
                .stream()
                .map(CategoryResponse::fromEntity)
                .collect(Collectors.toList());
    }

    // GET /api/admin/categories/{id} — get one
    @GetMapping("/{id}")
    public ResponseEntity<?> getOne(@PathVariable Long id) {
        return categoryService.getCategoryById(id)
                .map(cat -> ResponseEntity.ok((Object) CategoryResponse.fromEntity(cat)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Category not found with id: " + id)));
    }

    // POST /api/admin/categories — create (with validation)
 // POST /api/admin/categories — create (with validation)
    @PostMapping
    public ResponseEntity<?> create(@Valid @RequestBody CategoryRequest request) {
        WasteCategory saved = categoryService.createCategory(request);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(CategoryResponse.fromEntity(saved));
    }

    // PUT /api/admin/categories/{id} — update (with validation)
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id,
                                     @Valid @RequestBody CategoryRequest request) {
        return categoryService.updateCategory(id, request)
                .map(cat -> ResponseEntity.ok((Object) CategoryResponse.fromEntity(cat)))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Category not found with id: " + id)));
    }

    // DELETE /api/admin/categories/{id} — soft delete
    @DeleteMapping("/{id}")
    public ResponseEntity<?> softDelete(@PathVariable Long id) {
        return categoryService.softDeleteCategory(id)
                .map(cat -> ResponseEntity.ok(
                        Map.of("message", "Category '" + cat.getName() + "' deactivated")))
                .orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Category not found with id: " + id)));
    }
}