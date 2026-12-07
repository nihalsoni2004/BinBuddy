-- =====================================================================
-- EcoLoop Nexus — database schema
-- MySQL 8.x
-- =====================================================================
--
-- HOW THIS FILE RELATES TO THE RUNNING APPLICATION
--
-- The application uses Hibernate with `spring.jpa.hibernate.ddl-auto=update`,
-- which means the tables below are normally created automatically from the JPA
-- entity classes on first startup. You do NOT have to run this file to get the
-- project working.
--
-- It exists because "the schema" should be readable without reverse-engineering
-- eight Java classes, and because ddl-auto=update is not something you would
-- ship to production — it silently alters tables and never drops anything.
--
-- This file was written to match the entities exactly. To regenerate it from a
-- live database instead (recommended before final submission, so it reflects
-- what actually ran):
--
--     mysqldump -u root -p --no-data --skip-comments ecoloop_nexus > schema.sql
--
-- =====================================================================

CREATE DATABASE IF NOT EXISTS ecoloop_nexus
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE ecoloop_nexus;

-- ---------------------------------------------------------------------
-- admins
-- Seeded automatically on first run by AdminSeeder:
--   admin@ecoloop.com / admin123
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS admins (
    admin_id   BIGINT       NOT NULL AUTO_INCREMENT,
    name       VARCHAR(255) NOT NULL,
    email      VARCHAR(255) NOT NULL,
    password   VARCHAR(255) NOT NULL,   -- BCrypt hash, never plaintext
    role       VARCHAR(255) NOT NULL DEFAULT 'ADMIN',
    PRIMARY KEY (admin_id),
    UNIQUE KEY uk_admins_email (email)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- citizens
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS citizens (
    citizen_id INT          NOT NULL AUTO_INCREMENT,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(100) NOT NULL,
    password   VARCHAR(255) NOT NULL,   -- BCrypt hash
    mobile     VARCHAR(15)  NULL,
    address    TEXT         NULL,
    role       ENUM('CITIZEN') NOT NULL DEFAULT 'CITIZEN',
    created_at DATETIME     NULL,
    PRIMARY KEY (citizen_id),
    UNIQUE KEY uk_citizens_email (email)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- vendors
-- is_active defaults to FALSE: a vendor cannot log in until an admin
-- approves them. This is the approval gate for the whole vendor module.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vendors (
    id             BIGINT       NOT NULL AUTO_INCREMENT,
    business_name  VARCHAR(255) NOT NULL,
    email          VARCHAR(255) NOT NULL,
    password       VARCHAR(255) NULL,   -- BCrypt hash
    contact_number VARCHAR(255) NOT NULL,
    service_area   VARCHAR(255) NULL,
    is_active      BIT(1)       NOT NULL DEFAULT b'0',
    created_at     DATETIME     NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_vendors_email (email)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- waste_categories
-- Soft-deleted via `active` rather than removed, so historical bookings
-- keep pointing at a category that still exists.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS waste_categories (
    id            BIGINT         NOT NULL AUTO_INCREMENT,
    name          VARCHAR(255)   NOT NULL,
    description   VARCHAR(255)   NULL,
    price_per_kg  DECIMAL(19,2)  NOT NULL,
    active        BIT(1)         NOT NULL DEFAULT b'1',
    PRIMARY KEY (id),
    UNIQUE KEY uk_waste_categories_name (name)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- bookings
-- The centre of the schema. vendor_id is nullable because a booking is
-- created before an admin assigns a vendor to it.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
    booking_id   BIGINT        NOT NULL AUTO_INCREMENT,
    citizen_id   INT           NOT NULL,
    category_id  BIGINT        NOT NULL,
    vendor_id    BIGINT        NULL,     -- assigned later by an admin
    pickup_date  DATE          NOT NULL,
    time_slot    VARCHAR(20)   NOT NULL, -- MORNING | AFTERNOON | EVENING
    quantity_kg  DECIMAL(10,2) NOT NULL,
    status       VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
                 -- PENDING | CONFIRMED | IN_PROGRESS | COMPLETED | CANCELLED
    created_at   DATETIME      NULL,
    PRIMARY KEY (booking_id),
    KEY idx_bookings_citizen (citizen_id),
    KEY idx_bookings_category (category_id),
    KEY idx_bookings_vendor (vendor_id),
    KEY idx_bookings_status (status),
    CONSTRAINT fk_bookings_citizen
        FOREIGN KEY (citizen_id)  REFERENCES citizens (citizen_id),
    CONSTRAINT fk_bookings_category
        FOREIGN KEY (category_id) REFERENCES waste_categories (id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- collection_details
-- What the vendor actually collected, recorded on site. Kept separate
-- from bookings because the booked quantity is an estimate and the
-- collected weight is the measured fact — conflating them would lose
-- the difference.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS collection_details (
    id              BIGINT        NOT NULL AUTO_INCREMENT,
    booking_id      BIGINT        NOT NULL,
    vendor_id       BIGINT        NOT NULL,
    waste_type      VARCHAR(255)  NOT NULL,
    waste_weight_kg DECIMAL(19,2) NOT NULL,
    notes           VARCHAR(255)  NULL,
    collected_at    DATETIME      NOT NULL,
    PRIMARY KEY (id),
    KEY idx_collection_booking (booking_id),
    KEY idx_collection_vendor (vendor_id),
    CONSTRAINT fk_collection_vendor
        FOREIGN KEY (vendor_id) REFERENCES vendors (id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- payments
-- One payment per booking, enforced by the unique key on booking_id.
-- NOTE: the payment REST endpoints exist but no frontend currently calls
-- them — see docs/API.md.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
    payment_id     BIGINT        NOT NULL AUTO_INCREMENT,
    booking_id     BIGINT        NOT NULL,
    amount         DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(20)   NOT NULL,   -- UPI | CARD | CASH (simulated choice)
    transaction_id VARCHAR(50)   NOT NULL,
    status         VARCHAR(20)   NOT NULL,   -- SUCCESS | FAILED (simulated outcome)
    paid_at        DATETIME      NULL,
    PRIMARY KEY (payment_id),
    UNIQUE KEY uk_payments_booking (booking_id),
    UNIQUE KEY uk_payments_txn (transaction_id),
    CONSTRAINT fk_payments_booking
        FOREIGN KEY (booking_id) REFERENCES bookings (booking_id)
) ENGINE=InnoDB;

-- =====================================================================
-- Optional seed data for demos.
-- The admin account is created automatically by AdminSeeder, so only the
-- waste categories are seeded here.
-- =====================================================================
INSERT IGNORE INTO waste_categories (name, description, price_per_kg, active) VALUES
    ('Organic',       'Food scraps, garden waste, biodegradable matter', 2.00,  b'1'),
    ('Recyclable',    'Paper, cardboard, glass, clean plastics',         8.00,  b'1'),
    ('E-Waste',       'Electronics, batteries, cables, appliances',     25.00,  b'1'),
    ('Hazardous',     'Paint, chemicals, medical, solvents',            15.00,  b'1'),
    ('Bulk Waste',    'Furniture, mattresses, large household items',    5.00,  b'1'),
    ('General Waste', 'Non-recyclable residual household waste',         1.00,  b'1');
