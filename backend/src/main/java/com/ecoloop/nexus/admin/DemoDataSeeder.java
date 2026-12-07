package com.ecoloop.nexus.admin;

import com.ecoloop.nexus.booking.Booking;
import com.ecoloop.nexus.booking.BookingRepository;
import com.ecoloop.nexus.category.WasteCategory;
import com.ecoloop.nexus.category.WasteCategoryRepository;
import com.ecoloop.nexus.citizen.Citizen;
import com.ecoloop.nexus.citizen.CitizenRepository;
import com.ecoloop.nexus.collection.CollectionDetail;
import com.ecoloop.nexus.collection.CollectionRepository;
import com.ecoloop.nexus.common.BookingStatus;
import com.ecoloop.nexus.payment.Payment;
import com.ecoloop.nexus.payment.PaymentRepository;
import com.ecoloop.nexus.vendor.Vendor;
import com.ecoloop.nexus.vendor.VendorRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** Adds sample accounts and activity for a fresh local database. */
@Component
public class DemoDataSeeder implements CommandLineRunner {
    private static final String SAMPLE_PASSWORD = "demo123";

    private final CitizenRepository citizens;
    private final VendorRepository vendors;
    private final WasteCategoryRepository categories;
    private final BookingRepository bookings;
    private final CollectionRepository collections;
    private final PaymentRepository payments;
    private final PasswordEncoder passwordEncoder;

    public DemoDataSeeder(CitizenRepository citizens, VendorRepository vendors,
                          WasteCategoryRepository categories, BookingRepository bookings,
                          CollectionRepository collections, PaymentRepository payments,
                          PasswordEncoder passwordEncoder) {
        this.citizens = citizens;
        this.vendors = vendors;
        this.categories = categories;
        this.bookings = bookings;
        this.collections = collections;
        this.payments = payments;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(String... args) {
        List<Citizen> demoCitizens = List.of(
                citizen("Aarav", "aarav.demo@example.com", "9876501001", "Indiranagar, Bengaluru"),
                citizen("Diya", "diya.demo@example.com", "9876501002", "Jayanagar, Bengaluru"),
                citizen("Kabir", "kabir.demo@example.com", "9876501003", "Whitefield, Bengaluru")
        );
        List<Vendor> demoVendors = List.of(
                vendor("GreenPath Collections", "greenpath.demo@example.com", "9876502001", "Indiranagar, Bengaluru"),
                vendor("CleanCity Recyclers", "cleancity.demo@example.com", "9876502002", "Jayanagar, Bengaluru")
        );

        WasteCategory organic = category("Organic", "Food scraps and garden waste", "2.00");
        WasteCategory recyclable = category("Recyclable", "Paper, cardboard, glass and clean plastics", "8.00");
        WasteCategory eWaste = category("E-Waste", "Electronics, batteries and cables", "25.00");
        WasteCategory hazardous = category("Hazardous", "Paint, chemicals and batteries", "15.00");
        WasteCategory bulk = category("Bulk Waste", "Furniture and large household items", "5.00");
        WasteCategory general = category("General Waste", "Non-recyclable household waste", "1.00");

        // Seed a starter workflow if this is a fresh database.
        long currentDemoBookings = demoBookingCount();
        if (currentDemoBookings == 0) {
            Booking completed = booking(demoCitizens.get(0), demoVendors.get(0), recyclable,
                    LocalDate.now().minusDays(2), Booking.TimeSlot.MORNING,
                    "4.50", BookingStatus.COMPLETED);
            recordCompletedDemo(completed, demoVendors.get(0), "4.20", "TXN-0001",
                    Payment.PaymentMethod.UPI);

            booking(demoCitizens.get(0), demoVendors.get(1), organic,
                    LocalDate.now().plusDays(1), Booking.TimeSlot.AFTERNOON,
                    "3.00", BookingStatus.IN_PROGRESS);
            booking(demoCitizens.get(1), demoVendors.get(0), organic,
                    LocalDate.now().plusDays(2), Booking.TimeSlot.MORNING,
                    "2.50", BookingStatus.CONFIRMED);
            booking(demoCitizens.get(2), null, recyclable,
                    LocalDate.now().plusDays(3), Booking.TimeSlot.EVENING,
                    "6.00", BookingStatus.PENDING);
            currentDemoBookings = demoBookingCount();
        }

        // Older local installs already received the original four records.
        // Add a second batch exactly once so reports and status summaries have variety.
        if (currentDemoBookings < 12) {
            Booking completed2 = booking(demoCitizens.get(1), demoVendors.get(0), organic,
                    LocalDate.now().minusDays(1), Booking.TimeSlot.AFTERNOON,
                    "5.00", BookingStatus.COMPLETED);
            recordCompletedDemo(completed2, demoVendors.get(0), "4.70", "TXN-0002",
                    Payment.PaymentMethod.CARD);

            Booking completed3 = booking(demoCitizens.get(2), demoVendors.get(1), eWaste,
                    LocalDate.now().minusDays(3), Booking.TimeSlot.MORNING,
                    "1.50", BookingStatus.COMPLETED);
            recordCompletedDemo(completed3, demoVendors.get(1), "1.30", "TXN-0003",
                    Payment.PaymentMethod.UPI);

            Booking completed4 = booking(demoCitizens.get(1), demoVendors.get(1), hazardous,
                    LocalDate.now().minusDays(4), Booking.TimeSlot.EVENING,
                    "2.00", BookingStatus.COMPLETED);
            recordCompletedDemo(completed4, demoVendors.get(1), "1.80", "TXN-0004",
                    Payment.PaymentMethod.CASH);

            Booking completed5 = booking(demoCitizens.get(0), demoVendors.get(0), bulk,
                    LocalDate.now().minusDays(5), Booking.TimeSlot.AFTERNOON,
                    "8.00", BookingStatus.COMPLETED);
            recordCompletedDemo(completed5, demoVendors.get(0), "7.50", "TXN-0005",
                    Payment.PaymentMethod.UPI);

            booking(demoCitizens.get(2), demoVendors.get(0), general,
                    LocalDate.now().plusDays(4), Booking.TimeSlot.MORNING,
                    "3.00", BookingStatus.CONFIRMED);
            booking(demoCitizens.get(1), demoVendors.get(1), recyclable,
                    LocalDate.now().plusDays(1), Booking.TimeSlot.EVENING,
                    "2.50", BookingStatus.IN_PROGRESS);
            booking(demoCitizens.get(2), demoVendors.get(1), organic,
                    LocalDate.now().minusDays(1), Booking.TimeSlot.MORNING,
                    "1.50", BookingStatus.CANCELLED);
            booking(demoCitizens.get(0), null, eWaste,
                    LocalDate.now().plusDays(5), Booking.TimeSlot.AFTERNOON,
                    "1.00", BookingStatus.PENDING);
        }

        normalizeSampleLabels();
        System.out.println(">>> Sample account password: " + SAMPLE_PASSWORD);
        System.out.println(">>> Citizens: aarav.demo@example.com, diya.demo@example.com, kabir.demo@example.com");
        System.out.println(">>> Vendors: greenpath.demo@example.com, cleancity.demo@example.com");
    }

    private long demoBookingCount() {
        return bookings.findAll().stream()
                .filter(b -> b.getCitizen() != null
                        && b.getCitizen().getEmail().endsWith(".demo@example.com"))
                .count();
    }

    private void normalizeSampleLabels() {
        for (Payment payment : payments.findAll()) {
            String transactionId = payment.getTransactionId();
            if (transactionId != null && transactionId.startsWith("DEMO-")) {
                payment.setTransactionId(transactionId.substring("DEMO-".length()));
                payments.save(payment);
            }
        }
        for (CollectionDetail detail : collections.findAll()) {
            if ("Fictional demo collection record".equalsIgnoreCase(detail.getNotes())) {
                detail.setNotes("Collection recorded during platform setup");
                collections.save(detail);
            }
        }
    }

    private void recordCompletedDemo(Booking booking, Vendor vendor, String collectedWeight,
                                     String transactionId, Payment.PaymentMethod method) {
        CollectionDetail detail = new CollectionDetail();
        detail.setBookingId(booking.getBookingId());
        detail.setVendor(vendor);
        detail.setWasteType(booking.getCategory().getName());
        detail.setWasteWeightKg(new BigDecimal(collectedWeight));
        detail.setNotes("Collection recorded during platform setup");
        collections.save(detail);

        Payment payment = new Payment();
        payment.setBooking(booking);
        payment.setAmount(booking.getCategory().getPricePerKg().multiply(booking.getQuantityKg()));
        payment.setTransactionId(transactionId);
        payment.setStatus(Payment.PaymentStatus.SUCCESS);
        payment.setPaymentMethod(method);
        payments.save(payment);
    }

    private Citizen citizen(String name, String email, String mobile, String address) {
        Citizen c = citizens.findByEmail(email).orElseGet(Citizen::new);
        boolean isNew = c.getCitizenId() == null;
        c.setName(name); c.setEmail(email); c.setMobile(mobile); c.setAddress(address);
        if (isNew) c.setPassword(passwordEncoder.encode(SAMPLE_PASSWORD));
        return citizens.save(c);
    }

    private Vendor vendor(String name, String email, String phone, String area) {
        Vendor v = vendors.findByEmail(email).orElseGet(Vendor::new);
        boolean isNew = v.getId() == null;
        v.setBusinessName(name); v.setEmail(email); v.setContactNumber(phone);
        v.setServiceArea(area);
        if (isNew) v.setPassword(passwordEncoder.encode(SAMPLE_PASSWORD));
        if (isNew) v.setActive(true);
        return vendors.save(v);
    }

    private WasteCategory category(String name, String description, String price) {
        return categories.findAll().stream().filter(c -> c.getName().equalsIgnoreCase(name))
                .findFirst().orElseGet(() -> {
                    WasteCategory c = new WasteCategory();
                    c.setName(name); c.setDescription(description);
                    c.setPricePerKg(new BigDecimal(price)); c.setActive(true);
                    return categories.save(c);
                });
    }

    private Booking booking(Citizen citizen, Vendor vendor, WasteCategory category,
                            LocalDate date, Booking.TimeSlot slot, String quantity,
                            BookingStatus status) {
        Booking b = new Booking();
        b.setCitizen(citizen); b.setVendorId(vendor == null ? null : vendor.getId());
        b.setCategory(category); b.setPickupDate(date); b.setTimeSlot(slot);
        b.setQuantityKg(new BigDecimal(quantity)); b.setStatus(status);
        return bookings.save(b);
    }
}
