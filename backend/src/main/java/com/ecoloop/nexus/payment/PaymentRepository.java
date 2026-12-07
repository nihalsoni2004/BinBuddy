package com.ecoloop.nexus.payment;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {

    Optional<Payment> findByBooking_BookingId(Long bookingId);

    List<Payment> findByBooking_Citizen_CitizenIdOrderByPaidAtDesc(Integer citizenId);

    boolean existsByBooking_BookingId(Long bookingId);

    /** Every payment, newest first — feeds the admin transaction report. */
    List<Payment> findAllByOrderByPaidAtDesc();

    /** Payments for bookings assigned to one vendor — feeds vendor earnings. */
    List<Payment> findByBooking_VendorId(Long vendorId);
}
