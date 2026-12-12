# 06 — API Contracts & Additive PostgreSQL Data Model Changes

- **Repository:** `yamanalmasaleha-png/trukly-` (`working/biteshark-vps`)
- **Backend Modules:** [`server/vendor-operations-routes.js`](../../server/vendor-operations-routes.js), [`lib/vendor-operations.js`](../../lib/vendor-operations.js), [`server/admin-routes.js`](../../server/admin-routes.js), [`server/app.js`](../../server/app.js), [`lib/discovery.js`](../../lib/discovery.js)
- **Migration:** [`migrations/031_vendor_operations_and_saved_locations.sql`](../../migrations/031_vendor_operations_and_saved_locations.sql)

---

## 1. Domain Route Parity & Governance Mounting

- `REGISTERED_DOMAIN_ROUTE_COUNT === 30` in [`server/routes.js`](../../server/routes.js) is **preserved unchanged** (zero files added or deleted under `api/`).
- All 6 new `/api/vendor/*` operations endpoints are mounted via `VENDOR_OPERATIONS_PATHS` inside `isGovernanceApiPath(pathname)` ([`server/admin-routes.js`](../../server/admin-routes.js)) and dispatched through Step 3B of [`server/app.js`](../../server/app.js), inheriting:
  - `applyPrivateNoStoreHeaders(res)` (`Cache-Control: private, no-store, max-age=0`)
  - Step 0 Read-Only Admin Viewpoint Guard (`403 ADMIN_PREVIEW_READ_ONLY` when `X-BiteShark-Viewpoint: preview` is sent on any `POST`)
  - Central same-origin CSRF enforcement (`verifySameOriginMutationRequest`)
  - Central `14+` Pacific age-eligibility enforcement
  - `64 KiB` JSON body bound and Family A JSON envelopes (`{ ok: true, ... }` / `{ error, code }`)
  - Audited `Admin: Top` Act-on-Behalf (`X-BiteShark-Act-On-Behalf: 1` + `8..240` char `X-BiteShark-Support-Reason`)
  - Emergency write-pause integration (`isWritePaused('owner')` → `503 WRITE_PAUSED`)

---

## 2. New HTTP Endpoints (`CTR-VENDOR-DAILY-OPERATIONS`)

### 2.1 `GET /api/vendor/operations?vendor_id=<id>`
- **Auth / Roles:** `14+` authenticated `Vendor Staff`, `Vendor Owner`, or platform admin (`Admin: Mod` / `Admin: Top` read-only preview or AoB). Returns `401` if unauthenticated, `403` for unrelated customers or cross-vendor operators.
- **Response (`200`):**
  ```json
  {
    "ok": true,
    "pacific_today": "2026-12-12",
    "pacific_weekday": "Sat",
    "vendor_id": "iniguez",
    "actor_role": "owner",
    "read_only_preview": false,
    "act_on_behalf": false,
    "business": {
      "id": "iniguez",
      "name": "Tacos Iñiguez",
      "cuisine": "Mexican",
      "city": "Santa Rosa",
      "blurb": "...",
      "accepting_bookings": true,
      "event_bookable": true,
      "verified": true,
      "restrictions": { "vendor_access_suspended": false, "hidden_from_discovery": false, "bookings_restricted": false, "pager_restricted": false }
    },
    "live_service": {
      "status_key": "live_serving",
      "service_status": "serving",
      "is_open": true,
      "location": "Courthouse Square, Downtown Santa Rosa",
      "location_note": "Fresh batch ready",
      "lat": 38.4404,
      "lng": -122.7141,
      "coord_source": "owner_gps",
      "has_verified_coords": true,
      "expires_at": "2026-12-13T07:30:00.000Z",
      "remaining_minutes": 360,
      "updated_at": "2026-12-12T20:15:00.000Z"
    },
    "today_schedule": { "service_date": "2026-12-12", "status": "scheduled", "opens_at": "11:00", "closes_at": "21:00", "location": "Courthouse Square, Downtown Santa Rosa", "catering_unavailable": false },
    "suggested_hours": { "opens_at": "11:00", "closes_at": "21:00", "source": "today_schedule", "source_label": "From today's published schedule" },
    "regular_weekly_hours": { "Mon": { "enabled": false, "opens_at": "11:00", "closes_at": "20:00", "location": "" }, "...": "..." },
    "upcoming_schedule": [],
    "saved_locations": [],
    "recent_location": null,
    "operational_counts": { "active_pagers": 0, "cooking_pagers": 0, "ready_pagers": 0, "pending_inquiries": 0, "accepted_inquiries": 0, "total_inquiries": 0 },
    "customer_projection": { "id": "iniguez", "open": true, "is_confirmed_service": true, "schedule_status": "live_open", "...": "exact evaluateVendorDiscoveryRow output" }
  }
  ```

### 2.2 `POST /api/vendor/checkin`
- **Auth / Roles:** `Vendor Staff` or `Vendor Owner` for assigned `vendor_id` (or `Admin: Top` with Act-on-Behalf headers). Blocked if `vendor_access_suspended` or `isWritePaused('owner')`.
- **Body:** `{ vendor_id, location, location_note?, lat?, lng?, clear_coords?, mode: 'serving_now' | 'opening_later', opens_at?, closes_at?, ttl_minutes?, remember_spot?, spot_label?, saved_location_id? }`.
- **Atomic Side Effects (`withTransaction`):**
  1. Re-verifies row-locked membership (`reverifyVendorMembershipInTx(..., 'staff', { vendorLockMode: 'NO KEY UPDATE' })`).
  2. Validates coordinate pair (`[-90, 90]`, `[-180, 180]`, rejecting `(0, 0)` and partial single-axis coords; resets coords to `NULL` + `coord_source = 'owner_text_only'` when manual text-only location is submitted).
  3. Computes shift-aligned `expires_at` from `closes_at` in `America/Los_Angeles` (clamped to `5..1440` minutes, supporting overnight shifts).
  4. Upserts `truck_settings` (`is_open`, `service_status`, `location`, `location_note`, `lat`, `lng`, `coord_source`, `expires_at`).
  5. Upserts today's `owner_schedule` row (`status = 'scheduled'`, `opens_at`, `closes_at`, `location`) while preserving existing `catering_unavailable`.
  6. Optionally creates or touches (`use_count + 1`, `last_used_at = now()`) a `vendor_saved_locations` row under `SET LOCAL app.vendor_id`.
  7. Appends an `audit_logs` record, calls `invalidateDiscoveryCache()`, and returns the fresh `operations` snapshot.

### 2.3 `POST /api/vendor/service-status`
- **Auth / Roles:** `Vendor Staff`, `Vendor Owner`, or `Admin: Top` AoB.
- **Supported `action` Values:**
  - `'start_service'` / `'resume'` → `is_open = true`, `service_status = 'serving'` (refreshes shift `expires_at` if expired).
  - `'opening_later'` → `is_open = false`, `service_status = 'opening_later'`, updates `opens_at` / `closes_at`.
  - `'update_hours'` → updates today's `opens_at` / `closes_at` in `owner_schedule` and realigns `truck_settings.expires_at`.
  - `'pause'` → `is_open = false`, `service_status = 'paused'` (keeps spot and hours ready for 1-tap resume).
  - `'sold_out'` → `is_open = false`, `service_status = 'sold_out'` (projects `schedule_status = 'sold_out_today'` to customers).
  - `'end_service'` → `is_open = false`, `service_status = 'ended'`, `expires_at = now()` (expires live map pin without deleting profile, saved spots, or future schedule rows).

### 2.4 `GET /api/vendor/saved-locations`, `POST /api/vendor/saved-locations`, `POST /api/vendor/saved-locations/delete`
- **Auth / Roles:** `Vendor Staff`, `Vendor Owner`, or `Admin: Top` AoB (read also allowed for `Admin: Mod` / `Top` preview).
- **Validation:** Up to `40` saved spots per vendor (`MAX_SAVED_LOCATIONS_PER_VENDOR`), `label` `1..80` chars, `location` `2..160` chars, optional `location_note <= 160` chars, optional `default_opens_at` / `default_closes_at` (`HH:MM`), optional finite `lat`/`lng`. Deduplicates case-insensitively on `(vendor_id, lower(label))` when creating without an explicit `id`.

### 2.5 `POST /api/vendor/weekly-hours`
- **Auth / Roles:** **`Vendor Owner` only** (or `Admin: Top` AoB) — `Vendor Staff` receives `403` because permanent weekly operating hours are business-level configuration.
- **Validation:** Normalizes `Mon`..`Sun` map (`{ enabled: boolean, opens_at: 'HH:MM', closes_at: 'HH:MM', location?: string }`), persists to `owner_profiles.regular_weekly_hours`, writes `audit_logs`, and invalidates discovery cache.

---

## 3. Compatible Refinements to Existing Domain Routes & Discovery

1. **[`api/owner/schedule.js`](../../api/owner/schedule.js):**
   - Forwards `req._testNow` / `req._now` to `getPacificToday(now)` for deterministic historical clock testing.
   - Accepts optional boolean `catering_unavailable` (defaulting to `status === 'unavailable'` for 100% backward compatibility with existing callers).
2. **[`api/bookings/create.js`](../../api/bookings/create.js) & [`api/trucks/availability.js`](../../api/trucks/availability.js):**
   - Check `owner_schedule.catering_unavailable` (with `42703` fallback to `status === 'unavailable'`) so marking a day closed for walk-up service (`status = 'unavailable', catering_unavailable = false`) does **not** inadvertently block private-event inquiries unless the vendor opted to block catering on that date.
   - Evaluates vendor eligibility and date availability (`400` / `409`) before per-user pending inquiry rate limits (`429`).
3. **[`lib/discovery.js`](../../lib/discovery.js):**
   - Extends `DISCOVERY_VENDOR_SELECT` (with `42703` N-1 schema fallback) to read `truck_settings.service_status`, `truck_settings.location_note`, and `owner_profiles.regular_weekly_hours`.
   - `evaluateSchedulePrecedence` honors live lifecycle overrides (`sold_out` → `sold_out_today`, `ended` → `ended_today`, `paused` → `owner_paused_today`, `opening_later` → `opening_soon`) when `truck_settings.updated_at >= owner_schedule.updated_at`, preventing an earlier `owner_schedule` row from overriding a vendor's mid-shift Pause, Sold Out, or End Service action.
   - Integrates `owner_profiles.regular_weekly_hours` at recurring-hours precedence (below date-specific `owner_schedule` and live `truck_settings`, above curated seed `vendors.recurring_schedule`).

---

## 4. Additive Migration `031_vendor_operations_and_saved_locations.sql`

| Object | Change Type | Constraints & Security |
|---|---|---|
| `public.vendor_saved_locations` | `CREATE TABLE IF NOT EXISTS` | `id UUID PRIMARY KEY`, `vendor_id TEXT NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE`, non-empty `label` (`<= 80`) & `location` (`<= 160`), `location_note` (`<= 160`), paired finite `lat`/`lng` bounds (`[-90,90]`, `[-180,180]`, rejecting `(0,0)`), `HH:MM` regex checks on `default_opens_at`/`default_closes_at`, unique `(vendor_id, lower(label))` index, **`ENABLE` + `FORCE ROW LEVEL SECURITY`** (`vendor_saved_locations_vendor_select/insert/update/delete` keyed to `current_setting('app.vendor_id', true) = vendor_id OR current_setting('app.admin_internal', true) = 'true'`). |
| `public.truck_settings.service_status` | `ADD COLUMN IF NOT EXISTS` | `TEXT`, `CHECK (service_status IS NULL OR service_status IN ('serving', 'opening_later', 'paused', 'sold_out', 'ended'))`. |
| `public.truck_settings.location_note` | `ADD COLUMN IF NOT EXISTS` | `TEXT`, `CHECK (location_note IS NULL OR char_length(location_note) <= 160)`. |
| `public.owner_schedule.catering_unavailable` | `ADD COLUMN IF NOT EXISTS` | `BOOLEAN` (nullable; `NULL` inherits `status = 'unavailable'` for 100% N-1 rollback and raw-SQL backward compatibility, while explicit `true` / `false` decouples private-event catering blocks from walk-up closures). |
| `public.owner_profiles.regular_weekly_hours` | `ADD COLUMN IF NOT EXISTS` | `JSONB`, `CHECK (regular_weekly_hours IS NULL OR jsonb_typeof(regular_weekly_hours) = 'object')`. |

**Rollback Compatibility (`N-1`):** Every new column is nullable or defaulted, `001`–`030` checksums are untouched, and `lib/discovery.js`, `api/owner/location.js`, `api/owner/schedule.js`, `api/bookings/create.js`, and `api/trucks/availability.js` include PostgreSQL `42703` (`undefined_column`) fallback queries.
