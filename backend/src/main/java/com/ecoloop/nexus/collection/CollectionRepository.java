package com.ecoloop.nexus.collection;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * Collection-detail data access.
 *
 * The @EntityGraph annotations exist for the same reason as the ones on
 * BookingRepository, plus one that matters more here:
 *
 * CollectionController returns CollectionDetail ENTITIES directly, and
 * CollectionDetail.vendor is FetchType.LAZY with a public getter and no
 * @JsonIgnore — so Jackson serialises it. With spring.jpa.open-in-view=false
 * (now set), that serialisation happens after the transaction has closed, and
 * touching an uninitialised proxy there throws LazyInitializationException.
 *
 * Fetching the vendor as part of the query avoids that, and removes an N+1 at
 * the same time: listing a vendor's collections previously issued one extra
 * query per row.
 *
 * The cleaner long-term fix is a CollectionResponse DTO so entities never reach
 * the web layer at all, consistent with how bookings are handled. That changes
 * the vendor module's response shape, so it is noted here rather than done.
 */
public interface CollectionRepository extends JpaRepository<CollectionDetail, Long> {

    @EntityGraph(attributePaths = {"vendor"})
    Optional<CollectionDetail> findByBookingId(Long bookingId);

    @EntityGraph(attributePaths = {"vendor"})
    List<CollectionDetail> findByVendorId(Long vendorId);
}
