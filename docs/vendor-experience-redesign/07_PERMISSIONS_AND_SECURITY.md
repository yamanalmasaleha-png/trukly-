# 07 — Permissions, Role Boundaries & Security Analysis

- **Repository:** `yamanalmasaleha-png/trukly-` (`working/biteshark-vps`)
- **Enforcement Modules:** [`lib/authz.js`](../../lib/authz.js), [`lib/vendor-operations.js`](../../lib/vendor-operations.js), [`server/vendor-operations-routes.js`](../../server/vendor-operations-routes.js), [`server/admin-routes.js`](../../server/admin-routes.js), [`server/app.js`](../../server/app.js), [`migrations/031_vendor_operations_and_saved_locations.sql`](../../migrations/031_vendor_operations_and_saved_locations.sql)

---

## 1. Six-Role Vendor Operations Permission Matrix

Every capability is enforced on the server inside `withTransaction(db, async tx => ...)` with row-locked session & membership re-verification (`verifySessionAndEligibilityInTx` + `reverifyVendorMembershipInTx`). Client UI visibility is purely ergonomic and never relied upon for security.

| Action / Endpoint | Anonymous | Customer (`14+`) | Vendor Staff (Assigned) | Vendor Owner (Assigned) | Admin: Mod | Admin: Top |
|---|---|---|---|---|---|---|
| `GET /vendor` HTML entry | `302 /login.html?next=%2Fvendor` | `200` (renders honest non-vendor claim/apply gate) | `200` (Today dashboard) | `200` (Today dashboard) | `200` (Preview / Mod tools) | `200` (Preview / AoB) |
| `GET /api/vendor/operations` | `401 AUTH_REQUIRED` | `403` | **Allow** (assigned vendor only) | **Allow** (assigned vendor only) | **Allow** (read-only preview) | **Allow** (preview or AoB) |
| `POST /api/vendor/checkin` | `401` | `403` | **Allow** *(unless `vendor_access_suspended`)* | **Allow** *(unless `vendor_access_suspended`)* | `403` (`ADMIN_PREVIEW_READ_ONLY` / forbidden) | **Only via audited AoB** |
| `POST /api/vendor/service-status` (`start_service`, `resume`, `opening_later`, `update_hours`, `pause`, `sold_out`, `end_service`) | `401` | `403` | **Allow** *(unless `vendor_access_suspended`)* | **Allow** *(unless `vendor_access_suspended`)* | `403` | **Only via audited AoB** |
| `GET\|POST /api/vendor/saved-locations` & `/delete` | `401` | `403` | **Allow** (assigned vendor + `FORCE RLS`) | **Allow** (assigned vendor + `FORCE RLS`) | `GET` only (`403` on `POST`) | `GET` preview; `POST` **only via AoB** |
| `POST /api/owner/schedule` (dated stops & exceptions) | `401` | `403` | **Allow** | **Allow** | `403` | **Only via audited AoB** |
| `POST /api/vendor/weekly-hours` (permanent weekly hours) | `401` | `403` | **`403` (Owner required)** | **Allow** | `403` | **Only via audited AoB** |
| `GET\|POST /api/pager/staff` & `POST /api/pager/update` | `401` | `403` | **Allow** *(blocked if `pager_restricted`)* | **Allow** *(blocked if `pager_restricted`)* | `403` | **Only via audited AoB** |
| `GET /api/owner/requests` (view catering inquiries) | `401` | `403` | **Allow (Read-only)** | **Allow** | `403` (uses `/api/admin/vendor-preview`) | **Allow** |
| `POST /api/owner/requests` (accept / decline inquiry) | `401` | `403` | **`403` (Owner required)** | **Allow** *(blocked if `bookings_restricted`)* | `403` | **Only via audited AoB** |
| `POST /api/owner/profile` (edit name, bio, `accepting_bookings`) | `401` | `403` | **`403` (Owner required)** | **Allow** *(self-elevation fields blocked)* | `403` | **Only via audited AoB** |
| `GET\|DELETE /api/vendor/members` & `POST /api/vendor/staff-invitations` | `401` | `403` | **`403` (Owner required)** | **Allow** | `403` | **Only via audited AoB** |
| `POST /api/issues` (`sharing_scope = 'vendor_service'`) | `401` | `403` (personal tickets only) | **Allow** (assigned vendor) | **Allow** (assigned vendor) | Triage via `/api/admin/issues*` | Full triage |

---

## 2. Defense-in-Depth Security Controls

1. **PostgreSQL `FORCE ROW LEVEL SECURITY` on `vendor_saved_locations`:**
   - Every transaction accessing `vendor_saved_locations` first verifies vendor authorization via `authorizeVendorOperation` / `authorizeVendorOperationsRead`, then scopes `SELECT set_config('app.vendor_id', $1, true)` inside `withTransaction`.
   - Even if an application query omitted a `WHERE vendor_id = $1` clause, PostgreSQL's `FORCE ROW LEVEL SECURITY` policy blocks cross-vendor reads and writes for the `NOSUPERUSER NOBYPASSRLS` runtime role (verified directly in `tests/vendor-experience.integration.cjs` Phase 3).
2. **Untrusted Client Storage & Multi-Vendor Isolation:**
   - `localStorage['truckly_owner_truck_id']` is treated strictly as a UI preference hint. Changing it in DevTools to another vendor's slug never grants read or write access (`403`).
   - On `biteshark:auth-signed-out`, `window.bitesharkVendorOps.resetOnSignOut()` clears in-memory operational snapshots, closes any open check-in/hours modals, and resets the access gate immediately.
3. **Read-Only Admin Viewpoint Synchronization & Mutation Lock:**
   - Resolved the baseline preview desynchronization (`02_BASELINE_UI_AUDIT.md` §1.6): when `Admin: Mod` or `Admin: Top` loads `/?viewpoint=vendor&vendor_id=iniguez#owner`, `ownerTruckId` synchronizes to `iniguez`, `GET /api/vendor/operations?vendor_id=iniguez` renders real `Tacos Iñiguez` operational data, tab navigation (`data-rx-allow-readonly="1"`) remains inspectable across all 4 tabs, all mutating buttons are locked in the UI, and `server/app.js` Step 0 rejects any `POST`/`PUT`/`PATCH`/`DELETE` carrying `X-BiteShark-Viewpoint: preview` with `403 ADMIN_PREVIEW_READ_ONLY`.
4. **Geolocation Privacy & Anti-Fabrication:**
   - Browser geolocation is requested **exclusively** when the operator taps `⌖ Use my current location` — never on page load and never via background `watchPosition` tracking.
   - `vendor_saved_locations` stores only spots explicitly saved by the vendor, never passive movement history.
   - Manual text check-ins reset coordinates to `NULL` (`coord_source = 'owner_text_only'`) rather than inventing approximate coordinates, and `findForbiddenSelfElevationField` continues to block self-assertion of `verified` or `photo_rights_basis`.
5. **XSS & Output Encoding:**
   - `public/vendor-ops.js` escapes all 5 HTML special characters (`&`, `<`, `>`, `"`, `'`) via `vopsEsc` (matching `public/diagnostics-client.js#escapeHtmlSafe`) on every business name, location string, spot note, saved-spot nickname, and error message before DOM insertion.
