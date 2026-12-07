# Setup — EcoLoop Nexus

Getting the project running from a fresh clone.

---

## Prerequisites

| Tool | Version | Check |
|---|---|---|
| JDK | 17+ | `java -version` |
| Maven | bundled wrapper | `./mvnw -v` |
| Node.js | 18+ | `node -v` |
| MySQL | 8.x | `mysql --version` |

---

## 1. Clone

```bash
git clone <repository-url>
cd BinBuddy
```

---

## 2. Database

Create the schema. The tables themselves are created automatically on first
startup by Hibernate, so an empty database is enough:

```sql
CREATE DATABASE ecoloop_nexus
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

To create the tables explicitly instead, or to seed the sample waste categories:

```bash
mysql -u root -p < database/schema.sql
```

---

## 3. Backend configuration

`application.properties` is committed and contains no credentials. Your
database password goes in a local file that is **gitignored**:

```bash
cd backend
```

Create `src/main/resources/application-local.properties`:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/ecoloop_nexus?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=Asia/Kolkata
spring.datasource.username=root
spring.datasource.password=YOUR_PASSWORD_HERE
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver
```

This file is listed in `.gitignore`, so local credentials stay out of the
repository.

---

## 4. Run the backend

```bash
cd backend
./mvnw spring-boot:run          # macOS / Linux
mvnw.cmd spring-boot:run        # Windows
```

Runs on **http://localhost:8080**. Check it:

```bash
curl http://localhost:8080/api/ping
# EcoLoop Nexus backend is alive!
```

On first startup `AdminSeeder` creates the default administrator and prints it
to the console.

---

## 5. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on **http://localhost:5173**.

If your backend is not on `localhost:8080` — a different machine for a presentation,
say — copy the example env file and point it at the right host:

```bash
cp .env.example .env.local
# then edit VITE_API_BASE_URL
```

---

## 6. Default accounts

| Role | Email | Password | Source |
|---|---|---|---|
| Admin | `admin@ecoloop.com` | `admin123` | Seeded by `AdminSeeder` on first run |
| Citizen | — | — | Register at `/register` |
| Vendor | — | — | Register at `/vendor/register`, **then approve as admin** |

> **A vendor cannot log in until an admin approves them.** Registering a vendor
> and immediately trying to sign in returns `403`, which looks like a bug and
> isn't. Sign in as admin → Vendors → Activate.

---

## 7. Walkthrough

The full end-to-end path, in the order that exercises every module:

1. **Admin** — sign in as `admin@ecoloop.com`, confirm waste categories exist
2. **Vendor** — register at `/vendor/register`
3. **Admin** — Vendors → **Activate** the new vendor
4. **Citizen** — register at `/register`, sign in, book a pickup
5. **Admin** — Bookings → assign the booking to the vendor
6. **Vendor** — sign in → open the request → advance
   `CONFIRMED → IN_PROGRESS → COMPLETED`, then record the collection
7. **Citizen** — reload the dashboard; the impact panel now counts that pickup

Step 3 is the one people forget, and it makes step 6 impossible.

---

## 8. Running the tests

```bash
cd backend
./mvnw test
```

`BookingStatusTransitionTest` covers the booking state machine — valid steps,
skipped stages, backwards moves and terminal states.

---

## 9. Building for production

```bash
cd backend && ./mvnw clean package     # → target/nexus-*.jar
cd frontend && npm run build           # → dist/
```

---

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| `Access denied for user 'root'` | Wrong password in `application-local.properties`, or the file wasn't created |
| `Unknown database 'ecoloop_nexus'` | Step 2 skipped — create the database first |
| Vendor login returns `403` | Account not approved. Activate it as admin |
| Frontend loads, all API calls fail | Backend not running, or `VITE_API_BASE_URL` points at the wrong host |
| CORS error in the console | Frontend origin isn't in `SecurityConfig.corsConfigurationSource()` — it allows ports 5173, 3000, 3001, 3002 |
| `Port 8080 already in use` | Another process has it. Change `server.port` or stop the other process |
| Login works, later calls return `401` | Token expired — 24-hour lifetime. Sign in again |

---

## Security note for deployment

`application.properties` currently contains the JWT signing secret in plain
text, and it is committed:

```properties
app.jwt.secret=EcoLoopNexusSecretKeyForJWTSigningMustBeAtLeast256BitsLong2024
```

Anyone with access to the repository can forge a valid token for any role. That
is acceptable for a local academic project and **not** acceptable anywhere else.
The fix is to read it from the environment:

```properties
app.jwt.secret=${JWT_SECRET:fallback-for-local-dev-only}
```

and set `JWT_SECRET` on the server. The same applies to
`spring.jpa.hibernate.ddl-auto=update`, which should become `validate` with
Flyway or Liquibase managing migrations.
