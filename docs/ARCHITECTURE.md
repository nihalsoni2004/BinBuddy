# Architecture â€” EcoLoop Nexus

> Diagrams are written in Mermaid, which GitHub renders natively. No image
> files to keep in sync with the code.

---

## 1. System overview

```mermaid
flowchart TB
    subgraph client["Browser â€” React 19 + Vite"]
        CIT["Citizen portal<br/>book &amp; track pickups"]
        VEN["Vendor portal<br/>collect &amp; record"]
        ADM["Admin portal<br/>approve, assign, report"]
    end

    subgraph api["Spring Boot 3 â€” REST API :8080"]
        SEC["Security filter chain<br/>JwtFilter â†’ SecurityConfig"]
        CTRL["Controllers<br/>thin, HTTP only"]
        SVC["Services<br/>business rules"]
        REPO["Repositories<br/>Spring Data JPA"]
    end

    DB[("MySQL 8<br/>ecoloop_nexus")]

    CIT -->|"Axios + JWT"| SEC
    VEN -->|"Axios + JWT"| SEC
    ADM -->|"Axios + JWT"| SEC

    SEC --> CTRL
    CTRL --> SVC
    SVC --> REPO
    REPO -->|"Hibernate"| DB
```

All three portals are one React application with role-based routing, and they
talk to one Spring Boot API. There is no separate service per role â€” the role
lives in the JWT and the API authorises against it.

---

## 2. Layered backend

The backend follows a strict Controller â†’ Service â†’ Repository layering, with
DTOs at every boundary.

```mermaid
flowchart LR
    REQ["HTTP request"] --> C["@RestController<br/><i>parse, validate, return status</i>"]
    C --> S["@Service<br/><i>business rules, transactions</i>"]
    S --> R["@Repository<br/><i>data access only</i>"]
    R --> E[("Entity / table")]
    S -.->|"maps to"| D["DTO"]
    D -.->|"serialised"| RES["HTTP response"]
```

**Why DTOs rather than returning entities.** A JPA entity carries things the
client must never see â€” the BCrypt password hash â€” and things it cannot use:
Hibernate proxies and lazy associations that blow up during JSON serialisation
once the persistence context closes. `BookingResponse.fromEntity()` flattens
the relationships to the handful of fields the client actually needs.

This project has already been bitten by the alternative: an endpoint returning a
raw `Booking` produced a 500 on completion, which is why
`updateBookingStatus` now returns `BookingResponse`.

---

## 3. Authentication and authorisation

```mermaid
sequenceDiagram
    participant U as User
    participant FE as React app
    participant AC as AuthController
    participant JF as JwtFilter
    participant API as Protected endpoint

    U->>FE: email + password
    FE->>AC: POST /api/auth/login
    AC->>AC: BCrypt.matches(raw, stored hash)
    AC-->>FE: { token, role, name, ... }
    FE->>FE: store token, route by role

    Note over FE,API: every later request

    FE->>JF: Authorization: Bearer <token>
    JF->>JF: validate signature + expiry
    JF->>JF: set SecurityContext (email + ROLE_*)
    JF->>API: forward
    API->>API: check ownership where applicable
    API-->>FE: 200 / 403
```

**One login for three roles.** `POST /api/auth/login` checks the credentials
against all three tables and returns the role it found. The user never chooses
a role, which removes a whole class of "I signed in on the wrong page" errors.
The frontend routes on the returned role.

**Two layers of authorisation.** Being authenticated is not the same as being
entitled:

| Layer | Where | What it stops |
|---|---|---|
| Role check | `SecurityConfig` â€” `/api/admin/**` requires `ROLE_ADMIN` | A citizen calling admin endpoints |
| Ownership check | `VendorService.assertOwnership()` | A vendor reading *another* vendor's data |

The second exists because vendor routes take the id from the URL
(`/api/vendors/{vendorId}/requests`). Authentication alone proves you are *a*
vendor, not that you are *that* vendor â€” without the check, changing the number
in the URL would expose another vendor's bookings and their customers' contact
details. That is an IDOR (Insecure Direct Object Reference), the "Broken Access
Control" category of the OWASP Top 10.

The citizen endpoints avoid the problem differently and more cleanly: they take
no id at all and derive the user from the token.

---

## 4. Booking lifecycle

The core business rule of the platform. Enforced server-side in
`VendorService.validateTransition()` and covered by
`BookingStatusTransitionTest`.

```mermaid
stateDiagram-v2
    [*] --> PENDING: citizen books
    PENDING --> CONFIRMED: vendor accepts
    CONFIRMED --> IN_PROGRESS: vendor starts
    IN_PROGRESS --> COMPLETED: vendor completes
    PENDING --> CANCELLED: citizen cancels
    COMPLETED --> [*]
    CANCELLED --> [*]
```

Transitions move **one step at a time**, never backwards, and `COMPLETED` and
`CANCELLED` are terminal. Anything else returns `400 Bad Request`.

This matters beyond tidiness: only `COMPLETED` bookings count towards the
environmental impact figures shown to citizens. If a booking could jump
straight to `COMPLETED`, the platform would credit users for waste that was
never collected.

---

## 5. End-to-end flow

```mermaid
sequenceDiagram
    actor C as Citizen
    actor A as Admin
    actor V as Vendor

    C->>+API: POST /api/bookings
    API-->>-C: booking created (PENDING)

    A->>+API: GET /api/admin/bookings
    A->>API: PUT /api/admin/bookings/{id}/assign/{vendorId}
    API-->>-A: vendor assigned

    V->>+API: GET /api/vendors/{id}/requests
    API-->>-V: assigned bookings

    V->>API: PUT .../status â†’ CONFIRMED
    V->>API: PUT .../status â†’ IN_PROGRESS
    V->>API: PUT .../status â†’ COMPLETED
    V->>API: POST /api/collections/{vendorId}

    C->>+API: GET /api/bookings/my
    API-->>-C: status COMPLETED + impact updated
```

---

## 6. Module structure

| Module | Backend packages | Frontend |
|---|---|---|
| Admin, shared UI | `admin`, `category`, `report` | `pages/*.jsx`, `components/AdminUI.jsx` |
| Citizen, authentication | `citizen`, `auth`, `common.security`, `config` | `pages/citizen/**` |
| Vendor, collections | `vendor`, `collection` | `pages/vendor/**` |

Shared surfaces include `Booking`, `BookingResponse`, `SecurityConfig`, and the
design tokens in `tailwind.config.js`.

---

## 7. Frontend structure

```
src/
â”œâ”€â”€ api/            axios instances â€” base URL + JWT interceptors
â”œâ”€â”€ components/     shared UI (AdminUI, headers, dialogs, ImpactPanel)
â”œâ”€â”€ hooks/          useApiData (fetch/loading/error), useCountUp
â”œâ”€â”€ lib/            impact.js â€” CO2 and recycling calculations
â”œâ”€â”€ pages/          one file per screen, grouped by role
â”œâ”€â”€ index.css       design tokens as component classes
â””â”€â”€ responsive.css  breakpoint shims for pages still on inline styles
```

**Design tokens.** All colour lives in `tailwind.config.js`. Components use
`brand-700`, `ink-400`, `surface-border` and so on â€” never raw hex. This was
not the original state: the project accumulated four separate green palettes,
before they were unified.

**A Tailwind constraint worth knowing.** Tailwind scans source as plain text
and keeps only class names it can literally see. `` `bg-${tone}-500` `` produces
no CSS at all. Every dynamic class in this codebase is therefore written out in
full inside a lookup map â€” see `TONES` in `AdminUI.jsx`.

---

## 8. Known limitations

Stated plainly, because knowing your system's weak points is worth more than
pretending it has none.

| Limitation | Detail |
|---|---|
| JWT secret in the repo | `application.properties` contains the signing key. It should come from an environment variable. |
| No refresh tokens | A 24-hour token; the user re-authenticates when it expires. |
| Payment API unused | Endpoints exist and work; no frontend calls them. |
| `ddl-auto=update` | Convenient in development, unsafe for production â€” it never drops and can silently alter. |
| Flat COâ‚‚ factor | Impact uses one rate for all materials. See the comment block in `lib/impact.js`. |
| Test coverage | The booking state machine is tested. The rest is manual. |

