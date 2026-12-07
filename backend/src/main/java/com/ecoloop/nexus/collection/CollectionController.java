package com.ecoloop.nexus.collection;

import com.ecoloop.nexus.collection.dto.CollectionDetailRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/collections")
@CrossOrigin(origins = "http://localhost:3000")
public class CollectionController {
	private final CollectionService collectionService;

    public CollectionController(CollectionService collectionService) {
        this.collectionService = collectionService;
    }

    // POST /api/collections/{vendorId}
    @PostMapping("/{vendorId}")
    public ResponseEntity<CollectionDetail> record(
            @PathVariable Long vendorId,
            @Valid @RequestBody CollectionDetailRequest req) {
        CollectionDetail saved = collectionService.recordCollection(vendorId, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    // GET /api/collections/vendor/{vendorId}
    @GetMapping("/vendor/{vendorId}")
    public ResponseEntity<List<CollectionDetail>> getByVendor(
            @PathVariable Long vendorId) {
        return ResponseEntity.ok(collectionService.getMyCollections(vendorId));
    }
    // GET /api/collections/booking/{bookingId}
    @GetMapping("/booking/{bookingId}")
    public ResponseEntity<CollectionDetail> getByBooking(
            @PathVariable Long bookingId) {
        return ResponseEntity.ok(collectionService.getByBookingId(bookingId));
    }
}
