package com.ecoloop.nexus.collection;

import com.ecoloop.nexus.collection.dto.CollectionDetailRequest;
import com.ecoloop.nexus.vendor.Vendor;
import com.ecoloop.nexus.vendor.VendorRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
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
public class CollectionService {
	private final CollectionRepository collectionRepository;
    private final VendorRepository vendorRepository;

    public CollectionService(CollectionRepository collectionRepository,
                             VendorRepository vendorRepository) {
        this.collectionRepository = collectionRepository;
        this.vendorRepository = vendorRepository;
    }

    // --- Record collection after pickup is done ---
    public CollectionDetail recordCollection(Long vendorId,
                                             CollectionDetailRequest req) {
        // Check vendor exists
        Vendor vendor = vendorRepository.findById(vendorId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Vendor not found"));

        // Prevent duplicate entry for same booking
        if (collectionRepository.findByBookingId(req.getBookingId()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
            		"Collection already recorded for booking: " + req.getBookingId());
        }

        CollectionDetail detail = new CollectionDetail();
        detail.setBookingId(req.getBookingId());
        detail.setVendor(vendor);
        detail.setWasteType(req.getWasteType());
        detail.setWasteWeightKg(req.getWasteWeightKg());
        detail.setNotes(req.getNotes());
        return collectionRepository.save(detail);
    }

    // --- Get all collections done by this vendor ---
    public List<CollectionDetail> getMyCollections(Long vendorId) {
        return collectionRepository.findByVendorId(vendorId);
    }

    // --- Get one collection by booking ID ---
    public CollectionDetail getByBookingId(Long bookingId) {
        return collectionRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "No collection record found for booking: " + bookingId));
    }
}
