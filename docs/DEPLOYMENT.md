# Deployment — EcoLoop Nexus

The full stack is deployed and publicly reachable.

| Piece | Platform | URL |
|---|---|---|
| Frontend | Vercel | https://ecoloop-nexus.vercel.app |
| Backend API | Render (Docker) | https://ecoloop-nexus-api.onrender.com |
| Database | Aiven MySQL 8.4 | Bangalore region, private |

All three run on free tiers with no payment method attached. Frontend and
backend both redeploy automatically on every push to `main`.

---

## Architecture of the deployment

```
Browser
   │  HTTPS
   ▼
Vercel  ──────────►  Render  ──────────►  Aiven MySQL
(static React        (Spring Boot         (managed MySQL 8.4,
 bundle, CDN)         in a container)      Bangalore)
```

Three separate providers rather than one, because free MySQL and free
container hosting rarely come from the same vendor. The pieces are joined
entirely through environment variables — no hostname or credential is
committed anywhere.

**Why Aiven's Bangalore region matters:** every query crosses the network to
the database. Render's Singapore region to Aiven's Bangalore is roughly
50 ms; a US region would be 250 ms or more, on *every single query*. A page
issuing five queries would spend over a second in network latency alone.
Co-locating the two is the cheapest performance decision in this deployment.

---

## Known constraints of the free tier

Real, and worth stating plainly rather than discovering during a demo.

**Cold starts.** Render free instances spin down after 15 minutes of
inactivity. The next request wakes the container, and Spring Boot startup on
0.1 CPU takes **around 110 seconds** — measured from the deploy logs, not
estimated. A visitor arriving cold waits roughly two minutes.

Mitigation: open the site two minutes before showing it to anyone. It stays
warm through 15 minutes of continued activity.

**512 MB RAM.** The JVM is explicitly capped at 75% of that via
`-XX:MaxRAMPercentage=75.0` in the Dockerfile. Without the cap the JVM sizes
its heap as though it owned the machine, exceeds the container limit, and is
OOM-killed by the platform with no Java stack trace — the process simply
disappears. This is the most common cause of Spring Boot failing on free
hosting.

**1 GB database storage.** Ample for demonstration data; not a production
figure.

### Recommendation for the viva

**Demonstrate from the local stack, not the deployed one.** Not because the
deployment is unreliable, but because locally you can show the console:
Hibernate's SQL output, the query-count difference the entity graphs make,
the admin seeder running. The deployed URL proves the system is real and
belongs on a CV; the local run is what demonstrates the engineering.

---

## Part 1 — Database (Aiven)

1. Sign up at [aiven.io](https://aiven.io). No card required for the free plan.
2. **Create service → MySQL → Free plan.** Choose a region close to the
   backend's region.
3. Wait for **Running**.
4. From **Overview → Connection information**, note host, port, user
   (`avnadmin`), database (`defaultdb`) and password.

### The schema is not loaded manually

`spring.jpa.hibernate.ddl-auto=update` means Hibernate creates every table
from the JPA entity classes on first startup. `database/schema.sql` documents
the schema for readers; it is not part of the deployment path.

Only the waste categories need seeding, since no code path creates them. The
admin account seeds itself on first run via `AdminSeeder`.

```bash
mysql --host=<host> --port=<port> --user=avnadmin --database=defaultdb \
      --ssl-mode=REQUIRED --password \
      -e "INSERT IGNORE INTO waste_categories (name, description, price_per_kg, active) VALUES
          ('Organic','Food scraps, garden waste, biodegradable matter',2.00,b'1'),
          ('Recyclable','Paper, cardboard, glass, clean plastics',8.00,b'1'),
          ('E-Waste','Electronics, batteries, cables, appliances',25.00,b'1'),
          ('Hazardous','Paint, chemicals, medical, solvents',15.00,b'1'),
          ('Bulk Waste','Furniture, mattresses, large household items',5.00,b'1'),
          ('General Waste','Non-recyclable residual household waste',1.00,b'1');"
```

### SSL is mandatory

Aiven rejects unencrypted connections. The JDBC URL must carry
`?sslMode=REQUIRED`, or it fails with
`Connections using insecure transport are prohibited`.

`REQUIRED` encrypts without validating the certificate chain. `VERIFY_CA`
would validate it, but requires importing Aiven's CA certificate into the JVM
truststore — meaningful work defending against an attacker impersonating
Aiven, which is not a threat this project needs to model.

---

## Part 2 — Backend (Render)

Deployed as a Docker container built from the **`Dockerfile` at the
repository root**.

### Why the Dockerfile is at the root, not in `backend/`

`backend/Dockerfile` would be tidier. It sits at the root because Render
exposes three interacting path settings — Root Directory, Docker Build
Context Directory, Dockerfile Path — whose combined behaviour is undocumented,
and getting it wrong produces errors that look like missing files rather than
misconfiguration.

Keeping it at the root lets Root Directory and Build Context stay empty. The
`COPY` instructions reach into `backend/` explicitly, which costs one word per
line and removes an entire class of deployment failure.

### Render settings

| Setting | Value |
|---|---|
| Language | Docker |
| Branch | `main` |
| Region | Singapore |
| Instance Type | Free |
| Root Directory | *(empty)* |
| Docker Build Context Directory | *(empty)* |
| **Dockerfile Path** | **`/Dockerfile`** |
| Health Check Path | *(empty)* |
| Auto-Deploy | On Commit |

> **`Dockerfile Path` must be `/Dockerfile`, with a leading slash.**
>
> The field renders a literal `.` prefix which is part of the value, not a
> placeholder — whatever you type is appended to it. `/Dockerfile` becomes
> `./Dockerfile`, which is correct. Every other form fails:
>
> | Entered | Render uses | Failure |
> |---|---|---|
> | *(empty)* | `.` | `failed to read dockerfile: is a directory` |
> | `Dockerfile` | `.Dockerfile` | `no such file or directory` |
> | `./Dockerfile` | `.` + `./Dockerfile` | `invalid local: lstat …/src/.` |
>
> This cost four failed deploys to work out. Recorded here so it costs the
> next person none.

**Health Check Path is deliberately empty.** The application exposes no health
endpoint. Pointing Render at a path that returns 404 makes it conclude the
service is unhealthy and restart it, in a loop. Empty means Render only checks
that something is listening on the port.

*(A production service would add one — Spring Boot Actuator provides
`/actuator/health` with a single dependency.)*

### Port binding

Container platforms assign a port and pass it in as `PORT`; the application
does not choose. `application.properties` therefore reads:

```properties
server.port=${PORT:8080}
```

An application hardcoded to 8080 starts successfully and is still reported
unhealthy, because nothing is listening where the platform is looking. The
`:8080` fallback leaves local development unchanged.

### Backend environment variables

| Variable | Value |
|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://<host>:<port>/defaultdb?sslMode=REQUIRED` |
| `SPRING_DATASOURCE_USERNAME` | `avnadmin` |
| `SPRING_DATASOURCE_PASSWORD` | *(from Aiven)* |
| `JWT_SECRET` | 32+ character random string — `openssl rand -base64 48` |
| `CORS_ALLOWED_ORIGINS` | `https://ecoloop-nexus.vercel.app` |

No code reads `SPRING_DATASOURCE_URL`. Spring Boot's **relaxed binding** maps
the environment variable onto the `spring.datasource.url` property
automatically — uppercase to lowercase, underscores to dots. This is why the
database can be configured entirely from the environment with no code change,
and how the same jar runs against a local MySQL and a managed one without
recompiling.

**`JWT_SECRET` is not optional.** The fallback in `application.properties` is
committed to a public repository. Anyone who reads it can forge a token
claiming `role: ADMIN` and the backend will accept it — the signature
genuinely checks out, because they hold the key. Locally harmless. On a public
URL, a complete authentication bypass.

---

## Part 3 — Frontend (Vercel)

| Setting | Value |
|---|---|
| Root Directory | `frontend` |
| Framework | Vite (auto-detected) |
| `VITE_API_BASE_URL` | `https://ecoloop-nexus-api.onrender.com` |

No trailing slash and no `/api` — `src/api/axios.js` appends `/api` itself.

### Vite environment variables are build-time

Vite **inlines** `VITE_*` variables into the JavaScript bundle when it builds.
Changing the value in the Vercel dashboard does nothing to the bundle already
sitting on the CDN — the old value stays baked in until you rebuild.

**Always redeploy after changing an environment variable.** Deployments →
latest → ⋯ → Redeploy. This is the most common "I changed it and nothing
happened" deployment confusion.

### The SPA rewrite

React Router resolves routes in the browser. Without a rewrite, loading
`https://ecoloop-nexus.vercel.app/admin/bookings` directly asks Vercel for a
file at that path, which does not exist — a 404, even though navigating there
by clicking works fine. `frontend/vercel.json` serves `index.html` for every
path and lets the router take over.

Netlify equivalent: `frontend/public/_redirects`, already present.

---

## Security posture

Correct:

- Passwords BCrypt-hashed, never stored or logged in plaintext
- `JWT_SECRET` is a private per-environment value, not the committed default
- Database credentials exist only as environment variables
- `.dockerignore` excludes `application-local.properties`, so no secret enters
  an image layer — deleting a file in a later layer does **not** remove it
  from an earlier one
- TLS everywhere: browser→Vercel, browser→Render, Render→Aiven
- CORS restricted to one exact origin (wildcards are invalid alongside
  `allowCredentials(true)` in any case)

Known and not yet addressed:

- **The seeded admin password is published.** `AdminSeeder` creates
  `admin@ecoloop.com` / `admin123`, and that pair appears in this repository's
  README. On a publicly reachable deployment it must be changed after first
  boot.
- `ddl-auto=update` is convenient in development and unsuitable for production
  — it alters tables silently and never drops anything. A real deployment
  would use `validate` plus Flyway or Liquibase.
- Any credential that has appeared in a screenshot, a chat or a commit should
  be rotated. Aiven's console has a one-click password reset.

---

## Troubleshooting

| Symptom | Cause |
|---|---|
| First request hangs ~2 minutes | Cold start. Expected, not a fault |
| `failed to read dockerfile: is a directory` | Dockerfile Path empty; set `/Dockerfile` |
| `invalid local: resolve : lstat …/src/.` | Dockerfile Path carries a `.` prefix; use `/Dockerfile` |
| `Unable to determine Dialect without JDBC metadata` | Hibernate could not reach MySQL — the real error is higher in the log |
| `Access denied … (using password: NO)` | The password was never sent. In Git Bash paste with **right-click**; `Ctrl+V` does nothing at a password prompt |
| `Connections using insecure transport are prohibited` | `?sslMode=REQUIRED` missing from the JDBC URL |
| Site loads, every API call fails | Deployed origin missing from `CORS_ALLOWED_ORIGINS` |
| API calls still go to `localhost` | Vercel not redeployed after the variable change |
| 404 on refresh or a direct link | SPA rewrite missing |
| Container dies with no stack trace | OOM. Check `-XX:MaxRAMPercentage` is set |
| Login works, later calls 401 | Token expired (24h default) |

---

## Redeploying

Both platforms watch `main`:

```bash
git push origin develop:main
```

Vercel rebuilds the frontend, Render the backend. Neither needs a manual step.
Render reuses the cached Maven dependency layer, so later builds are far
quicker than the first.
