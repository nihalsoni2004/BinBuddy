package com.ecoloop.nexus.booking;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

import com.ecoloop.nexus.common.BookingStatus;

/**
 * Booking data access.
 *
 * ---------------------------------------------------------------------------
 * WHY EVERY FINDER CARRIES @EntityGraph
 * ---------------------------------------------------------------------------
 * Booking.citizen and Booking.category are both FetchType.LAZY, and
 * BookingResponse.fromEntity() reads fields from each of them:
 *
 *     r.citizenName  = b.getCitizen().getName();
 *     r.categoryName = b.getCategory().getName();
 *
 * Without an entity graph, Hibernate issues one query for the bookings and
 * then two more PER BOOKING to resolve those proxies — the classic N+1
 * problem. Listing 50 bookings on the admin dashboard cost
 * 1 + (2 x 50) = 101 round trips to MySQL.
 *
 * @EntityGraph tells Hibernate to LEFT JOIN both associations into the
 * original query, so the same page costs exactly 1. The improvement scales
 * with row count: the more data the system holds, the worse the old behaviour
 * would have become.
 *
 * This is visible without any tooling — spring.jpa.show-sql=true is already
 * enabled, so the query count can be counted in the console before and after.
 *
 * Why not just make the associations EAGER instead? Because that forces the
 * join on every query touching a Booking, including ones that never look at
 * the citizen or category. @EntityGraph keeps the decision at the query level,
 * where it belongs.
 * ---------------------------------------------------------------------------
 */
@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    /** A citizen's own bookings, newest first. Feeds GET /api/bookings/my. */
    @EntityGraph(attributePaths = {"citizen", "category"})
    List<Booking> findByCitizen_CitizenIdOrderByCreatedAtDesc(Integer citizenId);

    @EntityGraph(attributePaths = {"citizen", "category"})
    List<Booking> findByCitizen_CitizenIdAndBookingId(Integer citizenId, Long bookingId);

    /** Everything assigned to one vendor. Feeds the vendor dashboard. */
    @EntityGraph(attributePaths = {"citizen", "category"})
    List<Booking> findByVendorId(Long vendorId);

    @EntityGraph(attributePaths = {"citizen", "category"})
    List<Booking> findByVendorIdAndStatus(Long vendorId, BookingStatus status);

    /**
     * Every booking in the system, for the admin dashboard.
     *
     * Overrides JpaRepository.findAll() purely to attach the entity graph.
     * This was the worst offender: it is the one query that grows with the
     * whole table rather than with a single user's data.
     */
    @Override
    @EntityGraph(attributePaths = {"citizen", "category"})
    List<Booking> findAll();

    /**
     * Single booking with its associations already loaded.
     *
     * Overriding findById matters because the status-update path reads a
     * booking, mutates it, then maps it to a BookingResponse — which touches
     * citizen and category. Without the graph, that mapping fires two extra
     * queries after the write.
     */
    @Override
    @EntityGraph(attributePaths = {"citizen", "category"})
    Optional<Booking> findById(Long bookingId);
}
