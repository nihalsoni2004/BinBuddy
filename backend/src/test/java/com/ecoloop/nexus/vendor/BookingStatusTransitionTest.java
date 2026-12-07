package com.ecoloop.nexus.vendor;

import com.ecoloop.nexus.common.BookingStatus;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.EnumSource;
import org.springframework.web.server.ResponseStatusException;

import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

/**
 * Tests for the booking status state machine in VendorService.
 *
 * WHY THIS IS THE THING WE TEST FIRST
 * A booking's lifecycle is the core business rule of the platform:
 * PENDING -> CONFIRMED -> IN_PROGRESS -> COMPLETED, one step at a time, never
 * skipping and never going backwards. If that rule breaks, a vendor could mark
 * a booking COMPLETED without ever collecting anything — and the environmental
 * impact figures shown to citizens would then be counting waste that was never
 * picked up.
 *
 * It is also pure logic: no database, no HTTP, no Spring context. High value,
 * zero setup. That combination is what makes it the right place to begin
 * testing, rather than chasing coverage everywhere.
 *
 * TWO NOTES ON HOW IT'S WIRED
 *
 * 1. validateTransition is private. Rather than widen its visibility purely to
 *    suit a test, we reach it by reflection. Production code shouldn't be
 *    reshaped for tests when the workaround is this contained.
 *
 * 2. VendorService is constructed with nulls. Its constructor only assigns
 *    fields, and validateTransition touches none of them, so no database or
 *    mocking framework is needed. If that ever stops being true this test will
 *    fail loudly, which is the correct outcome.
 */
class BookingStatusTransitionTest {

    private final VendorService service = new VendorService(null, null, null);

    /** Invoke the private VendorService.validateTransition(current, next). */
    private void validate(BookingStatus current, BookingStatus next) throws Exception {
        Method m = VendorService.class.getDeclaredMethod(
                "validateTransition", BookingStatus.class, BookingStatus.class);
        m.setAccessible(true);
        try {
            m.invoke(service, current, next);
        } catch (InvocationTargetException e) {
            // Unwrap, so the test sees the real ResponseStatusException rather
            // than the reflection wrapper.
            if (e.getCause() instanceof RuntimeException re) throw re;
            throw e;
        }
    }

    // ------------------------------------------------------------------
    // Valid transitions
    // ------------------------------------------------------------------
    @ParameterizedTest(name = "{0} -> {1} is allowed")
    @CsvSource({
            "PENDING,     CONFIRMED",
            "CONFIRMED,   IN_PROGRESS",
            "IN_PROGRESS, COMPLETED",
    })
    @DisplayName("each forward step in the lifecycle is accepted")
    void allowsForwardSteps(BookingStatus from, BookingStatus to) {
        assertDoesNotThrow(() -> validate(from, to));
    }

    // ------------------------------------------------------------------
    // Skipping a stage — the case that would let a vendor claim a
    // collection they never actually made.
    // ------------------------------------------------------------------
    @ParameterizedTest(name = "{0} -> {1} is rejected")
    @CsvSource({
            "PENDING,   IN_PROGRESS",
            "PENDING,   COMPLETED",
            "CONFIRMED, COMPLETED",
    })
    @DisplayName("skipping a stage is rejected")
    void rejectsSkippedStages(BookingStatus from, BookingStatus to) {
        assertThrows(ResponseStatusException.class, () -> validate(from, to));
    }

    // ------------------------------------------------------------------
    // Going backwards
    // ------------------------------------------------------------------
    @ParameterizedTest(name = "{0} -> {1} is rejected")
    @CsvSource({
            "CONFIRMED,   PENDING",
            "IN_PROGRESS, CONFIRMED",
            "COMPLETED,   IN_PROGRESS",
    })
    @DisplayName("moving backwards is rejected")
    void rejectsBackwardSteps(BookingStatus from, BookingStatus to) {
        assertThrows(ResponseStatusException.class, () -> validate(from, to));
    }

    // ------------------------------------------------------------------
    // Terminal states accept nothing at all
    // ------------------------------------------------------------------
    @ParameterizedTest(name = "COMPLETED -> {0} is rejected")
    @EnumSource(BookingStatus.class)
    @DisplayName("COMPLETED is a terminal state")
    void completedIsTerminal(BookingStatus to) {
        assertThrows(ResponseStatusException.class,
                () -> validate(BookingStatus.COMPLETED, to));
    }

    @ParameterizedTest(name = "CANCELLED -> {0} is rejected")
    @EnumSource(BookingStatus.class)
    @DisplayName("CANCELLED is a terminal state")
    void cancelledIsTerminal(BookingStatus to) {
        assertThrows(ResponseStatusException.class,
                () -> validate(BookingStatus.CANCELLED, to));
    }

    @Test
    @DisplayName("no status may transition to itself")
    void rejectsSelfTransition() {
        for (BookingStatus s : BookingStatus.values()) {
            assertThrows(ResponseStatusException.class, () -> validate(s, s),
                    s + " -> " + s + " should be rejected");
        }
    }
}
