# BinBuddy

**Smart waste pickup booking platform.** Citizens schedule waste collections,
approved vendors carry them out and record what was actually collected, and
administrators oversee the whole chain.

**ðŸ”— Live: [ecoloop-nexus.vercel.app](https://ecoloop-nexus.vercel.app)** â€” fully
functional. Register, sign in, and book a pickup against the real API.

| Piece | Platform |
|---|---|
| Frontend | Vercel |
| Backend API | Render â€” [ecoloop-nexus-api.onrender.com](https://ecoloop-nexus-api.onrender.com) |
| Database | Aiven MySQL 8.4, Bangalore |

> â³ **The first request takes about two minutes.** Render's free tier spins
> the container down after 15 minutes of inactivity, and Spring Boot needs
> roughly 110 seconds to start on 0.1 CPU. It's cold, not broken. Everything
> after that first request is fast.
>
> Full deployment notes, free-tier trade-offs and troubleshooting:
> [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).

---

## The problem

India generates **1,70,338 tonnes of municipal solid waste every day**, and
only about **91,512 tonnes of it is formally treated** â€” roughly 46% is burned,
buried, or dumped. There are around **3,084 dumpsites** covering some 10,000
hectares.

*Source: [Central Pollution Control Board, Annual Report on Solid Waste
Management 2021â€“22](https://cpcb.nic.in/uploads/MSW/MSW_AnnualReport_2021-22.pdf).*

At street level the problem is mundane: getting waste collected properly means
chasing an informal collector, or giving up and leaving it at the corner.
BinBuddy connects households directly to approved vendors, so a pickup is
scheduled, tracked, and accountable at every step â€” and every kilogram is
traceable from doorstep to processing.

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router 7, Tailwind CSS 3, Axios |
| Backend | Spring Boot 3, Spring Security, Spring Data JPA / Hibernate |
| Database | MySQL 8 |
| Auth | JWT (jjwt), BCrypt password hashing |
| Build | Maven wrapper, npm |
| Language | Java 17, JavaScript (ES2022) |

---

## The three roles

| Role | Can do |
|---|---|
| **Citizen** | Register, book a pickup by category/date/slot, track status live, see their environmental impact |
| **Vendor** | Register (admin approval required), view assigned jobs, advance status, record collected weight |
| **Admin** | Approve or suspend vendors, assign bookings, manage waste categories, view analytics |

A **single sign-in** serves all three. The server returns the role and the app
routes accordingly â€” the user never picks a role, which removes a whole class
of "signed in on the wrong page" errors.

---

## Documentation

| Document | Contents |
|---|---|
| [docs/SETUP.md](docs/SETUP.md) | Prerequisites, configuration, running, walkthrough, troubleshooting |
| [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) | Deploying the frontend, environment variables, CORS and mixed-content notes |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | System and layer diagrams, auth flow, booking state machine, known limitations |
| [docs/DATABASE.md](docs/DATABASE.md) | ER diagram and the reasoning behind the schema |
| [docs/API.md](docs/API.md) | Every endpoint, with access levels and error codes |
| [database/schema.sql](database/schema.sql) | Full DDL plus sample seed data |

---

## Quick start

```bash
# 1. Database
mysql -u root -p -e "CREATE DATABASE ecoloop_nexus CHARACTER SET utf8mb4;"

# 2. Backend â€” add your DB password first
#    backend/src/main/resources/application-local.properties  (gitignored)
cd backend && ./mvnw spring-boot:run        # â†’ http://localhost:8080

# 3. Frontend
cd frontend && npm install && npm run dev   # â†’ http://localhost:5173

# 4. EcoScanner model service (separate PowerShell window)
cd scanner
py -3.12 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app:app --host 127.0.0.1 --port 8090
```

EcoScanner downloads the YOLO11 model weights from Hugging Face on its first
start and caches them in your Windows Hugging Face cache. Keep this service running
alongside the backend and frontend. Full details and model limitations:
[scanner/README.md](scanner/README.md).

Default admin, seeded on first run: **`admin@ecoloop.com` / `admin123`**

Sample accounts are seeded on backend startup. Their shared password is
**`demo123`**:

| Role | Email |
|---|---|
| Citizen | `aarav.demo@example.com` |
| Citizen | `diya.demo@example.com` |
| Citizen | `kabir.demo@example.com` |
| Vendor (active) | `greenpath.demo@example.com` |
| Vendor (active) | `cleancity.demo@example.com` |

The sample database includes bookings in pending, confirmed, in-progress and
completed states, plus a collection record and a simulated payment. Existing
bookings are retained. On startup, only the known sample account display names
and visible sample transaction labels are cleaned; login emails and passwords
stay the same.

### EcoBot setup

EcoBot sends each question and a role-scoped data snapshot from the backend to
the Gemini API. Set `GEMINI_API_KEY` in the backend environment before starting
Spring Boot. For local PowerShell use:

```powershell
$env:GEMINI_API_KEY = "YOUR_GEMINI_API_KEY"
cd backend
.\mvnw.cmd spring-boot:run
```

Do not put the key in the frontend or commit it. The model can be selected with
`GEMINI_MODEL`; the default is `gemini-3.5-flash-lite`.

> Vendors cannot log in until an admin approves them. Register a vendor, then
> activate it from Admin â†’ Vendors. Full walkthrough in
> [docs/SETUP.md](docs/SETUP.md#7-walkthrough).

---

## Project structure

```
ecoloop-nexus/
â”œâ”€â”€ backend/          Spring Boot API
â”‚   â””â”€â”€ src/main/java/com/ecoloop/nexus/
â”‚       â”œâ”€â”€ admin/        admin endpoints, vendor approval, seeding
â”‚       â”œâ”€â”€ auth/         unified login
â”‚       â”œâ”€â”€ booking/      booking lifecycle
â”‚       â”œâ”€â”€ category/     waste categories
â”‚       â”œâ”€â”€ citizen/      citizen accounts and profiles
â”‚       â”œâ”€â”€ collection/   what a vendor actually collected
â”‚       â”œâ”€â”€ common/       shared enums, JWT filter and utilities
â”‚       â”œâ”€â”€ config/       security config, global exception handling
â”‚       â”œâ”€â”€ payment/      payment API (see note below)
â”‚       â”œâ”€â”€ report/       admin analytics
â”‚       â””â”€â”€ vendor/       vendor accounts and assigned work
â”œâ”€â”€ frontend/         React application
â”‚   â””â”€â”€ src/
â”‚       â”œâ”€â”€ api/          axios instances with JWT interceptors
â”‚       â”œâ”€â”€ components/   shared UI
â”‚       â”œâ”€â”€ hooks/        data fetching, count-up animation
â”‚       â”œâ”€â”€ lib/          impact calculations
â”‚       â””â”€â”€ pages/        one file per screen, grouped by role
â”œâ”€â”€ database/         schema and seed data
â””â”€â”€ docs/             architecture, API, database, setup
```

---

## Notable implementation details

**Layered architecture with DTOs at every boundary.** Controllers stay thin,
services hold the business rules, repositories only touch data. Entities are
never returned directly â€” they carry password hashes and Hibernate proxies that
break JSON serialisation.

**Two layers of authorisation.** Role checks in `SecurityConfig` stop a citizen
calling admin endpoints. Ownership checks in `VendorService.assertOwnership()`
stop one vendor reading another vendor's data by editing the id in the URL â€”
an IDOR, the OWASP "Broken Access Control" category. Being authenticated is not
the same as being entitled.

**A server-enforced booking state machine.** `PENDING â†’ CONFIRMED â†’
IN_PROGRESS â†’ COMPLETED`, one step at a time, never backwards. Covered by
`BookingStatusTransitionTest`. It matters because only `COMPLETED` bookings
count towards a citizen's impact figures â€” a booking that could jump straight
to completed would credit waste nobody collected.

**Environmental impact as a first-class feature.** Citizens see kilograms
diverted, COâ‚‚ avoided and a tree equivalent. The constants are documented
assumptions rather than invented precision â€” see the comment block in
`frontend/src/lib/impact.js`.

**A single design token system.** All colour lives in `tailwind.config.js`.
The project previously accumulated four separate green palettes, one per
before they were unified.

---

## Known limitations

Listed deliberately â€” see
[ARCHITECTURE.md](docs/ARCHITECTURE.md#8-known-limitations) for the full set.

- The **payment API is implemented but no UI calls it**; it was scoped into the
  backend and the frontend was not built within the timeline.
- The **JWT secret is committed** in `application.properties`. It should come
  from an environment variable before this runs anywhere real.
- `ddl-auto=update` is convenient in development and unsafe for production.
- Test coverage is limited to the booking state machine.

---


