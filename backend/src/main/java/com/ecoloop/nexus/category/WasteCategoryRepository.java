package com.ecoloop.nexus.category;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface WasteCategoryRepository extends JpaRepository<WasteCategory, Long> {
    List<WasteCategory> findByActiveTrue();
    boolean existsByName(String name);
}
