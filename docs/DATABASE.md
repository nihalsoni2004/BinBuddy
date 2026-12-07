# Database — EcoLoop Nexus

MySQL 8, schema name `ecoloop_nexus`. The full DDL is in
[`../database/schema.sql`](../database/schema.sql).

---

## Entity relationship diagram

```mermaid
erDiagram
    CITIZENS ||--o{ BOOKINGS : "places"
    WASTE_CATEGORIES ||--o{ BOOKINGS : "classifies"
    VENDORS ||--o{ BOOKINGS : "assigned to"
    BOOKINGS ||--o| COLLECTION_DETAILS : "collected as"
    BOOKINGS ||--o| PAYMENTS : "paid by"
    VENDORS ||--o{ COLLECTION_DETAILS : "records"

    CITIZENS {
        int citizen_id PK
        varchar name
        varchar email UK
        varchar password "BCrypt hash"
        varchar mobile
        text address
        enum role "CITIZEN"
        datetime created_at
    }

    VENDORS {
        bigint id PK
        varchar business_name
        varchar email UK
        varchar password "BCrypt hash"
        varchar contact_number
        varchar service_area
        bit is_active "false until admin approves"
        datetime created_at
    }

    ADMINS {
        bigint admin_id PK
        varchar name
        varchar email UK
        varchar password "BCrypt hash"
        varchar role "ADMIN"
    }

    WASTE_CATEGORIES {
        bigint id PK
        varchar name UK
        varchar description
        decimal price_per_kg
        bit active "soft delete flag"
    }

    BOOKINGS {
        bigint booking_id PK
        int citizen_id FK
        bigint category_id FK
        bigint vendor_id FK "null until assigned"
        date pickup_date
        varchar time_slot "MORNING|AFTERNOON|EVENING"
        decimal quantity_kg "citizen's estimate"
        varchar status "PENDING|CONFIRMED|IN_PROGRESS|COMPLETED|CANCELLED"
        datetime created_at
    }

    COLLECTION_DETAILS {
        bigint id PK
        bigint booking_id
        bigint vendor_id FK
        varchar waste_type
        decimal waste_weight_kg "measured on site"
        varchar notes
        datetime collected_at
    }

    PAYMENTS {
        bigint payment_id PK
        bigint booking_id FK "unique - one payment per booking"
        decimal amount
        varchar transaction_id UK
        varchar status
        datetime paid_at
    }
```

`ADMINS` has no relationships by design: administrators act on the system, they
don't participate in bookings. Their identity comes from the JWT, so no foreign
key is needed to record who approved a vendor.

---

## Design decisions worth defending

### Why `quantity_kg` and `waste_weight_kg` both exist

They are not duplicates. `bookings.quantity_kg` is what the **citizen
estimated** when booking. `collection_details.waste_weight_kg` is what the
**vendor actually measured** at the doorstep. Storing one value would destroy
the difference between them — and that difference is exactly the thing an
operations team would want to analyse.

### Why `vendor_id` on bookings is nullable

A booking exists from the moment a citizen creates it, before any admin has
assigned it. Making the column `NOT NULL` would force a fake vendor or a
second table for unassigned work.

### Why categories are soft-deleted

`waste_categories.active` is a flag; rows are never removed. Deleting a
category would orphan every historical booking that referenced it. Deactivating
hides it from new bookings while old ones still resolve. This is why the admin
UI says "Deactivate" rather than "Delete".

### Why passwords are per-table rather than one users table

A single `users` table with a role column would be more normalised. Three
tables was the deliberate choice because the three roles have genuinely
different attributes — vendors have a service area and an approval flag,
citizens have a pickup address — and a merged table would be mostly null
columns. The cost is that `AuthController` checks three tables on login.

### Why `is_active` defaults to false on vendors

A newly registered vendor cannot log in until an admin approves them. The
default is the security control: forgetting to set it fails closed, not open.

---

## Working with the schema

The app runs `spring.jpa.hibernate.ddl-auto=update`, so tables are created from
the entity classes on first startup. You do not need to run `schema.sql`
manually to get going.

**Before final submission**, regenerate the file from your real database so it
matches exactly what ran:

```bash
mysqldump -u root -p --no-data --skip-comments ecoloop_nexus > database/schema.sql
```

To include the demo data as well:

```bash
mysqldump -u root -p --skip-comments ecoloop_nexus > database/dump.sql
```

**A note on `ddl-auto=update`:** it is convenient in development and wrong for
production. It never drops columns, applies changes silently, and can leave two
developers with subtly different schemas. A production system would use
Flyway or Liquibase with versioned migrations. Worth saying out loud if asked —
knowing why a convenient setting is unsafe is the point.
