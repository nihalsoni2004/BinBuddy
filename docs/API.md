# API reference — EcoLoop Nexus

Base URL: `http://localhost:8080` (configurable — see
[SETUP.md](SETUP.md)).

All protected endpoints expect:

```
Authorization: Bearer <jwt>
```

Tokens are issued by `POST /api/auth/login` and are valid for 24 hours.

---

## Access levels

| Level | Meaning |
|---|---|
| **Public** | No token. Listed in `SecurityConfig.permitAll()` |
| **Authenticated** | Any valid token |
| **Owner** | Valid token **and** the resource must belong to the caller |
| **Admin** | Requires `ROLE_ADMIN` (`/api/admin/**`) |

---

## Authentication

### `POST /api/auth/login` — Public

The single sign-in for all three roles. Checks the credentials against the
citizen, vendor and admin tables and returns whichever matched.

```json
{ "email": "citizen@example.com", "password": "secret123" }
```

```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "role": "CITIZEN",
  "name": "Ravi Kumar",
  "email": "citizen@example.com"
}
```

For `VENDOR` the response also carries `vendorId`. The frontend routes on
`role`: `CITIZEN → /dashboard`, `VENDOR → /vendor/dashboard`,
`ADMIN → /admin/bookings`.

| Status | When |
|---|---|
| `401` | Wrong email or password |
| `403` | Vendor account not yet approved by an admin |

---

## Citizens

| Method | Path | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/citizens/register` | Public | Create a citizen account |
| `POST` | `/api/citizens/login` | Public | Legacy role-specific login |
| `GET` | `/api/citizens/profile` | Authenticated | Own profile |
| `PUT` | `/api/citizens/profile` | Authenticated | Update own profile |

The profile endpoints take **no id**. The citizen is resolved from the token,
so there is no way to request somebody else's profile. This is the cleanest
form of the ownership problem discussed under *Vendors* below.

### `POST /api/citizens/register`

```json
{
  "name": "Ravi Kumar",
  "email": "abc@example.com",
  "password": "secret123",
  "mobile": "9876543210",
  "address": "12 MG Road, Bengaluru"
}
```

`409 Conflict` if the email is already registered.

---

## Bookings

| Method | Path | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/bookings` | Authenticated | Create a booking |
| `GET` | `/api/bookings/my` | Authenticated | Own bookings |
| `PUT` | `/api/bookings/{bookingId}/cancel` | Authenticated | Cancel own booking |

### `POST /api/bookings`

```json
{
  "categoryId": 2,
  "pickupDate": "2026-08-14",
  "timeSlot": "MORNING",
  "quantityKg": 5.5
}
```

Returns a `BookingResponse`:

```json
{
  "bookingId": 12,
  "status": "PENDING",
  "pickupDate": "2026-08-14",
  "timeSlot": "MORNING",
  "quantityKg": 5.50,
  "citizenId": 1,
  "citizenName": "XYX",
  "citizenMobile": "9876543210",
  "citizenAddress": "12 MG Road, Bengaluru",
  "categoryId": 2,
  "categoryName": "Recyclable",
  "vendorId": null,
  "createdAt": "2026-07-19T10:22:05"
}
```

`citizenMobile` and `citizenAddress` are included because the assigned vendor
has to physically reach the customer. They are only reachable through endpoints
scoped to the owner of the data — the citizen's own bookings, the assigned
vendor's requests, or an admin route.

---

## Vendors

| Method | Path | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/vendors/register` | Public | Register a business |
| `POST` | `/api/vendors/login` | Public | Legacy role-specific login |
| `GET` | `/api/vendors/{vendorId}/requests` | **Owner** | Assigned bookings |
| `PUT` | `/api/vendors/{vendorId}/requests/{bookingId}/status` | **Owner** | Advance status |
| `GET` | `/api/vendors/{vendorId}/profile` | **Owner** | Own profile |

> **Ownership enforcement.** These routes take `vendorId` from the URL. A valid
> token proves the caller is *a* vendor, not that they are *that* vendor —
> so `VendorService.assertOwnership()` compares the path id against the email in
> the JWT and returns `403` on a mismatch. Without it, editing the number in the
> URL would expose another vendor's bookings along with their customers' names,
> phone numbers and addresses. See [ARCHITECTURE.md](ARCHITECTURE.md#3-authentication-and-authorisation).

### `GET /api/vendors/{vendorId}/requests`

Optional filter: `?status=PENDING`

Returns `BookingResponse[]`.

### `PUT /api/vendors/{vendorId}/requests/{bookingId}/status`

```json
{ "status": "CONFIRMED" }
```

Valid transitions only — one step forward, never backwards:

```
PENDING → CONFIRMED → IN_PROGRESS → COMPLETED
```

| Status | When |
|---|---|
| `400` | Invalid transition (e.g. `PENDING → COMPLETED`) |
| `403` | Booking is not assigned to this vendor |
| `404` | No such booking |

---

## Collections

| Method | Path | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/collections/{vendorId}` | Authenticated | Record what was collected |
| `GET` | `/api/collections/vendor/{vendorId}` | Authenticated | This vendor's collections |
| `GET` | `/api/collections/booking/{bookingId}` | Authenticated | Collection for a booking |

```json
{
  "bookingId": 12,
  "wasteType": "Recyclable",
  "wasteWeightKg": 6.2,
  "notes": "Left at gate, sorted"
}
```

`wasteWeightKg` is the **measured** weight and will usually differ from the
citizen's estimate on the booking. Both are kept deliberately.

---

## Waste categories

| Method | Path | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/categories` | Public | Active categories for the booking form |
| `GET` | `/api/admin/categories` | Admin | All categories, including inactive |
| `GET` | `/api/admin/categories/{id}` | Admin | One category |
| `POST` | `/api/admin/categories` | Admin | Create |
| `PUT` | `/api/admin/categories/{id}` | Admin | Update |
| `DELETE` | `/api/admin/categories/{id}` | Admin | **Soft** delete — sets `active=false` |

`DELETE` does not remove the row. Historical bookings reference categories, so
deleting one would orphan them.

---

## Admin

| Method | Path | Purpose |
|---|---|---|
| `POST` | `/api/admin/login` | Legacy admin-only login |
| `GET` | `/api/admin/bookings` | Every booking in the system |
| `PUT` | `/api/admin/bookings/{bookingId}/assign/{vendorId}` | Assign a vendor |
| `GET` | `/api/admin/citizens` | List citizens |
| `GET` | `/api/admin/citizens/{id}` | One citizen |
| `GET` | `/api/admin/vendors` | List vendors |
| `PUT` | `/api/admin/vendors/{id}/activate` | Approve a vendor |
| `PUT` | `/api/admin/vendors/{id}/suspend` | Suspend a vendor |
| `GET` | `/api/admin/reports/summary` | Category totals and price range |
| `GET` | `/api/admin/reports/categories` | Per-category price tier breakdown |

All of `/api/admin/**` requires `ROLE_ADMIN`, enforced in `SecurityConfig`.

Activating a vendor sets `is_active = true`, which is what allows them to log
in at all. Suspending blocks login immediately; existing bookings are **not**
reassigned automatically.

---

## Payments — simulated, wired end to end

| Method | Path | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/payments/{bookingId}/pay` | Authenticated (owner) | Record a simulated payment for a COMPLETED booking |
| `GET` | `/api/payments/my` | Authenticated | Own payment history |
| `GET` | `/api/payments/vendor/{vendorId}/earnings` | **Owner** | A vendor's earnings summary + per-job payment status |
| `GET` | `/api/admin/reports/transactions` | Admin | Every payment, newest first (revenue record) |

### `POST /api/payments/{bookingId}/pay`

```json
{ "method": "UPI" }
```

`method` is one of `UPI`, `CARD`, `CASH`. The amount is **not** taken from the
request — it is computed server-side as `pricePerKg × quantityKg`, so the citizen
cannot change what they are charged.

```json
{
  "message": "Payment successful",
  "paymentId": 7,
  "transactionId": "TXN1839274651",
  "amount": 44.00,
  "method": "UPI",
  "status": "SUCCESS"
}
```

| Status | When |
|---|---|
| `400` | Booking not COMPLETED, already paid, method missing/invalid, or not the caller's booking |

### `GET /api/payments/vendor/{vendorId}/earnings`

Ownership-checked against the JWT (a vendor can only read their own earnings —
`403` otherwise). "Earned" counts only paid jobs:

```json
{
  "totalEarned": 128.50,
  "paidCount": 3,
  "unpaidCount": 1,
  "completedCount": 4,
  "jobs": [
    { "bookingId": 12, "categoryName": "Recyclable", "quantityKg": 5.5,
      "amount": 44.00, "paid": true, "method": "UPI",
      "transactionId": "TXN1839274651", "paidAt": "2026-07-20T18:04:11" }
  ]
}
```

### `GET /api/admin/reports/transactions`

Under `/api/admin/**`, so `ROLE_ADMIN` only. Returns a `PaymentResponse[]` — the
same flat shape the citizen history and the vendor view use — for the admin
revenue table.

> **Design note.** The payment API was always real; earlier it had no UI. It is
> now wired through all three portals: citizens pay (choosing a method), vendors
> see their earnings and which jobs are still unpaid, and admins see every
> transaction with a revenue total. A payment can only be made once a booking is
> `COMPLETED` — you cannot be charged for a pickup that has not happened.

---

## Utility

| Method | Path | Access | Purpose |
|---|---|---|---|
| `GET` | `/api/ping` | Public | Liveness check — returns a plain string |

---

## Error format

Errors are handled centrally by `GlobalExceptionHandler`:

```json
{ "error": "Invalid status transition: PENDING → COMPLETED" }
```

| Code | Meaning in this API |
|---|---|
| `400` | Validation failure or an illegal state transition |
| `401` | Missing, expired or invalid token |
| `403` | Authenticated but not entitled — wrong role, or not your resource |
| `404` | No such resource |
| `409` | Conflict — usually a duplicate email |
