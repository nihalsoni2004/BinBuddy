package com.ecoloop.nexus.booking;

import com.ecoloop.nexus.common.BookingStatus;
import com.ecoloop.nexus.category.WasteCategory;
import com.ecoloop.nexus.category.WasteCategoryRepository;
import com.ecoloop.nexus.citizen.Citizen;
import com.ecoloop.nexus.citizen.CitizenRepository;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotNull;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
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
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private CitizenRepository citizenRepository;

    @Autowired
    private WasteCategoryRepository categoryRepository;

    // ── CREATE BOOKING ───────────────────────────────────────────────────────
    public Booking createBooking(String citizenEmail, CreateBookingRequest req) {
        Citizen citizen = citizenRepository.findByEmail(citizenEmail)
                .orElseThrow(() -> new RuntimeException("Citizen not found"));

        WasteCategory category = categoryRepository.findById(req.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Waste category not found"));

        if (!category.isActive()) {
            throw new RuntimeException("This waste category is not currently active");
        }

        if (req.getPickupDate().isBefore(LocalDate.now())) {
            throw new RuntimeException("Pickup date cannot be in the past");
        }

        Booking booking = new Booking();
        booking.setCitizen(citizen);
        booking.setCategory(category);
        booking.setPickupDate(req.getPickupDate());
        booking.setTimeSlot(req.getTimeSlot());
        booking.setQuantityKg(req.getQuantityKg());
        booking.setStatus(BookingStatus.PENDING);

        return bookingRepository.save(booking);
    }

    // ── LIST MY BOOKINGS ─────────────────────────────────────────────────────
    public List<Booking> getMyBookings(String citizenEmail) {
        Citizen citizen = citizenRepository.findByEmail(citizenEmail)
                .orElseThrow(() -> new RuntimeException("Citizen not found"));

        return bookingRepository.findByCitizen_CitizenIdOrderByCreatedAtDesc(citizen.getCitizenId());
    }

    // ── CANCEL BOOKING ───────────────────────────────────────────────────────
    public Booking cancelBooking(String citizenEmail, Long bookingId) {
        Citizen citizen = citizenRepository.findByEmail(citizenEmail)
                .orElseThrow(() -> new RuntimeException("Citizen not found"));

        List<Booking> matches = bookingRepository
                .findByCitizen_CitizenIdAndBookingId(citizen.getCitizenId(), bookingId);

        if (matches.isEmpty()) {
            throw new RuntimeException("Booking not found or does not belong to you");
        }

        Booking booking = matches.get(0);

        if (booking.getStatus() == BookingStatus.IN_PROGRESS
                || booking.getStatus() == BookingStatus.COMPLETED) {
            throw new RuntimeException("Cannot cancel a booking that is already collected/completed");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        return bookingRepository.save(booking);
    }

    /**
     * A citizen's bookings, already mapped to DTOs.
     *
     * The controller used to fetch entities and map them itself. That worked
     * only because spring.jpa.open-in-view kept the Hibernate session alive
     * into the web layer — with it disabled, dereferencing booking.getCitizen()
     * in a controller risks LazyInitializationException.
     *
     * Mapping inside the service keeps entity access within the transaction
     * boundary, where it belongs. Entities should not escape the service layer
     * at all; the controller only ever sees DTOs.
     */
    public List<BookingResponse> getMyBookingResponses(String citizenEmail) {
        return getMyBookings(citizenEmail).stream()
                .map(BookingResponse::fromEntity)
                .toList();
    }

    // ── ESTIMATE PRICE (helper, used by controller too) ──────────────────────
    public BigDecimal estimatePrice(WasteCategory category, BigDecimal quantityKg) {
        return category.getPricePerKg().multiply(quantityKg);
    }
}

// ── CreateBookingRequest ──────────────────────────────────────────────────────
class CreateBookingRequest {

    @NotNull(message = "Category is required")
    private Long categoryId;

    // @FutureOrPresent, not just @NotNull: nothing previously stopped the API
    // accepting a pickup date in the past. The booking form sets min={today},
    // but client-side limits are a convenience, not a control — anyone calling
    // the endpoint directly bypassed it entirely.
    @NotNull(message = "Pickup date is required")
    @FutureOrPresent(message = "Pickup date cannot be in the past")
    private LocalDate pickupDate;

    @NotNull(message = "Time slot is required")
    private Booking.TimeSlot timeSlot;

    // Same reasoning: a negative or zero quantity was accepted, and quantity
    // feeds both the price estimate and the recycled-weight totals.
    @NotNull(message = "Quantity is required")
    @DecimalMin(value = "0.1", message = "Quantity must be at least 0.1 kg")
    private BigDecimal quantityKg;

    public Long getCategoryId()        { return categoryId; }
    public LocalDate getPickupDate()   { return pickupDate; }
    public Booking.TimeSlot getTimeSlot() { return timeSlot; }
    public BigDecimal getQuantityKg()  { return quantityKg; }

    public void setCategoryId(Long categoryId)         { this.categoryId = categoryId; }
    public void setPickupDate(LocalDate pickupDate)    { this.pickupDate = pickupDate; }
    public void setTimeSlot(Booking.TimeSlot timeSlot) { this.timeSlot = timeSlot; }
    public void setQuantityKg(BigDecimal quantityKg)   { this.quantityKg = quantityKg; }
}