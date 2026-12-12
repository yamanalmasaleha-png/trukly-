# 04 — Phased Implementation Plan (Phases B through G)

- **Repository:** `yamanalmasaleha-png/trukly-` (`working/biteshark-vps`)
- **Guiding Product Principle:** *"Open BiteShark. Tell us where you are. Tell us when you're serving. We'll help customers find you."*

---

## 1. Execution Architecture & Invariant Guardrails

1. **Preserve `REGISTERED_DOMAIN_ROUTE_COUNT === 30`:**
   - Do not add files under `api/`.
   - Implement new vendor-operations HTTP endpoints in `server/vendor-operations-routes.js` + `lib/vendor-operations.js`, mounted via `isGovernanceApiPath(pathname)` in `server/admin-routes.js`, using Family A envelopes (`{ ok: true, ... }` / `{ error, code }`) and `applyPrivateNoStoreHeaders(res)`.
2. **Additive, Rollback-Safe Database Migration (`migrations/031_vendor_operations_and_saved_locations.sql`):**
   - Never modify `001`–`030`.
   - Create `vendor_saved_locations` with strict coordinate bounds (`CHECK`), non-empty label/location constraints, and `ENABLE` + `FORCE ROW LEVEL SECURITY` keyed to `app.vendor_id` and `app.admin_internal`.
   - Add nullable/defaulted columns on `truck_settings`:
     - `service_status TEXT` (`CHECK (service_status IS NULL OR service_status IN ('serving', 'opening_later', 'paused', 'sold_out', 'ended'))`)
     - `location_note TEXT` (`CHECK (location_note IS NULL OR char_length(location_note) <= 160)`)
   - Add `catering_unavailable BOOLEAN NOT NULL DEFAULT false` on `owner_schedule` so date-specific walk-up schedule state is cleanly decoupled from private-event catering blocks while remaining backward-compatible with legacy `status = 'unavailable'`.
   - Add `regular_weekly_hours JSONB` on `owner_profiles` for vendor-configured recurring weekly operating hours (`Mon`–`Sun`).
3. **Preserve Discovery & Test Contracts:**
   - Fix `api/owner/schedule.js` to accept `req._testNow` when computing `pacificToday` so historical test fixtures (`tests/p1-unified-discovery.integration.cjs`) are deterministic across calendar dates.
   - Extend `lib/discovery.js` (`DISCOVERY_VENDOR_SELECT` + `evaluateSchedulePrecedence` + `evaluateVendorDiscoveryRow`) with schema-drift fallback (`42703` N-1 safety) so:
     - Newer live lifecycle overrides (`paused`, `sold_out`, `ended`, `opening_later`) and `location_note` project accurately to customers.
     - Vendor-configured `regular_weekly_hours` applies at recurring schedule precedence (below date-specific `owner_schedule` and live `truck_settings`, above curated seed `vendors.recurring_schedule`).
     - All 7 sections of `tests/p1-unified-discovery.integration.cjs` and all assertions in `tests/listing-verification.cjs` pass without modification to business assertions.
4. **Provisional Style Guide Compliance (`CMP-DOM-VENDOR-OPS`):**
   - Leave `docs/engineering/style-guide/decisions.json` untouched (`0 / 773` approved, `null` values preserved).
   - Inherit `public/color-calm.css` tokens (`--trk-paper`, `--trk-green`, `--trk-sage`, `--trk-border`, `--trk-rust`, `--cream`, `--ink`, `--muted`) and typography (`Fredoka` + `DM Sans`) in `public/vendor-ops.css`.

---

## 2. Phase-by-Phase Deliverables

### Phase B — Core Vendor Interface & 4-Tab Architecture
- Add `public/vendor-ops.css` and `public/vendor-ops.js` (`window.bitesharkVendorOps`), registered in `public/index.html` and `NO_CACHE_STATIC_FILES` in `server/app.js`.
- Reorganize `#ownerScreen` into four accessible ARIA tabs (`48–56px` min touch height, roving arrow keys, `data-rx-allow-readonly="1"` so read-only preview admins can inspect all tabs):
  1. **Today** (default): Business header & multi-vendor switcher, authoritative Service Status hero card, primary **`📍 I'm here — Check in`** CTA (or active live controls), Today's hours summary & quick edit, Operational Shortcuts (real active pickup tickets & real pending event inquiries), and canonical **Customer Listing Preview** (`cardHTML(t)` + 1-tap `openDetail(ownerTruckId)`).
  2. **Schedule**: Today's hours override, Regular Weekly Hours (`Mon`–`Sun`), Upcoming Scheduled Stops composer & list (with 1-tap Saved Spot autofill), Saved Spots manager, and decoupled Private Event Catering Availability card.
  3. **Customers**: Real Pickup Pager Kitchen Queue (`#kitchenPanel`, clearly separated from secondary demo disclosure + honest push/live-poll indicator), Event Catering Inquiries inbox (`#ownerRequests` + counters), and Marketing Kit (`#ownerMarketingCard`).
  4. **Business**: Business Profile summary & Edit trigger (`#ownerProfileModal`), Menu Photos preview (with explicit device-only / photo-rights disclosure), Owner-only Team & Staff Invitations (`#ownerTeamCard`), Moderator-only Community Moderation (`#ownerModerationCard`), and Vendor Support & Feedback (`#ownerSupportCard`).

### Phase C — Signature Simplified Check-In (`Go live on BiteShark`)
- Build `#vendorCheckinModal` (using BiteShark accessible dialog focus management & `inert` background locking):
  - **Location Selection:**
    - `⌖ Use my current location` (requests browser geolocation *only* on explicit tap; reverse-matches nearest Sonoma hub/coordinates cleanly without third-party tracking).
    - `Today's scheduled stop` 1-tap chip (when today has an `owner_schedule` location).
    - `Saved spots` 1-tap pills (`"Friday Brewery"`, `"Courthouse Square"`, etc.) + `Recent spot` chip.
    - `Quick Sonoma spot finder / address` + optional interactive Leaflet map pin adjustment when coordinates are present and `window.L` is available.
    - `Manual location description` fallback that works reliably when GPS is denied/unavailable or cellular reception is weak — never fabricating coordinates (`owner_text_only`), with raw latitude/longitude tucked inside an optional `<details>` *"Advanced: exact coordinates"* section.
  - **Optional Operational Spot Note:** Quick preset chips (`Fresh batch ready`, `Open late`, `Parked by main entrance`) + free-text note (`<= 160` chars).
  - **Integrated Today's Hours & Shift Expiration:**
    - Mode selector: **`Serving now`** vs **`Opening later today`**.
    - Prepopulates `Opens at` / `Closes at` from today's published schedule → regular weekly hours for today's Pacific weekday → saved spot usual hours → recent suggestion (explicitly labeled as a suggestion, never disguised as already-published hours).
    - Default live-location expiration automatically aligns with the end of today's service window in `America/Los_Angeles` (supporting overnight shifts and clamped within server's `5m..24h` contract, with manual override option).
  - **Remember This Spot:** Explicit checkbox + optional nickname (`"Saturday Farmers Market"`) saving to `vendor_saved_locations`.
  - **Authoritative Publish (`POST /api/vendor/checkin`):** Atomic server transaction updating `truck_settings`, synchronizing today's `owner_schedule`, and saving/touching `vendor_saved_locations`. Preserves all entered form state on validation/server/network failure; displays confirmation + 1-tap **Share my spot** only after server `200`.

### Phase D — Daily Service Lifecycle & Customer Consistency
- Implement `POST /api/vendor/service-status` supporting:
  - `start_service` / `resume` (`service_status = 'serving'`, `is_open = true`)
  - `opening_later` (`service_status = 'opening_later'`, `is_open = false` until opening or live start)
  - `update_hours` (updates today's closing/opening time & coordinated `expires_at` in `<= 10s`)
  - `pause` (`service_status = 'paused'`, `is_open = false` — temporary pause while keeping location & hours ready to resume in 1 tap)
  - `sold_out` (`service_status = 'sold_out'`, `is_open = false` — communicates `"Sold out today"` clearly to customers)
  - `end_service` (2-tap confirmation; sets `service_status = 'ended'`, `is_open = false`, expires live pin `expires_at = now` without deleting permanent vendor profile, saved spots, or future scheduled stops).
- Ensure customer discovery (`/api/trucks`, `/api/trucks/[id]`, `#openNow`, map pins, detail modal) reflects every lifecycle transition consistently.

### Phase E — Effortless Returning-Vendor Access, PWA & Scheduling
- Add `GET|HEAD /vendor` (and `/vendor/`) in `server/app.js` + `Disallow: /vendor` in `/robots.txt`.
- Add `"Vendor Operations"` (`url: "/vendor"`) and `"Quick Check-In"` (`url: "/vendor?checkin=1"`) shortcuts in `public/manifest.json`.
- Update `public/role-experience.js` and `public/app.js` so:
  - Signed-out `/vendor` redirects to `/login.html?next=%2Fvendor` and returns directly to the **Today** dashboard after OTP verification.
  - `?checkin=1` opens the Check-In sheet automatically once vendor membership is verified.
  - Returning vendors with `memberships.length > 0` never re-trigger `#vendorIntroScreen`, see a 1-tap **Vendor Hub** pill in `.topbar`, auto-select their single business (or remembered `truckly_owner_truck_id` revalidated on server), and can switch businesses cleanly if multi-business.
  - Signed-out or non-vendor users reaching `#ownerScreen` on `/` via `/vendor` or UI see a clear, honest Vendor Access gate (`Sign in to manage your business` / `Claim or add your food business`) rather than confusing pre-filled fake form inputs, while preserving VM unit-test compatibility in `public/app.js`.

### Phase F — Secondary Tools Reorganization & Governance Preservation
- Ensure `Admin: Mod` and `Admin: Top` read-only vendor preview (`?viewpoint=vendor&vendor_id=<id>`) locks all new check-in, lifecycle, saved-spot, weekly-hours, and secondary controls client-side AND enforces `403 ADMIN_PREVIEW_READ_ONLY` server-side, while `Admin: Top` Act-on-Behalf (`X-BiteShark-Act-On-Behalf: 1` + reason) works with full audit logging.
- Ensure `Vendor: Staff` can perform daily operations (check-in, saved spots, lifecycle status, dated schedule stops, pickup pager queue, read inquiries, submit support ticket) while remaining blocked from owner-only actions (profile edits, `accepting_bookings`, regular weekly hours if owner-scoped — let's allow `staff`+ to view weekly hours and `owner` to save permanent weekly defaults + accept/decline catering inquiries + team management).

### Phase G — Verification, Visual Audit, Code Registry & Handoff Package
- Execute new `tests/vendor-experience.integration.cjs` and `tests/vendor-experience-browser.e2e.cjs` (covering every scenario in Section 22 and capturing all "after" screenshots in `docs/vendor-experience-redesign/screenshots/after/`).
- Run full regression suite across unit, integration, browser E2E, style-guide, and code-registry validators.
- Update canonical engineering docs (`FRONTEND-MAP.md`, `BACKEND-MAP.md`, `API-CONTRACTS.md`, `DATA-MODEL.md`, `MIGRATIONS.md`, `AUTH-AND-PERMISSIONS.md`, `TESTING.md`, `GLOSSARY.md`, `KNOWN-DRIFT.md`, domain maps, `shared-contracts.json`, `canonical-components.json`), regenerate `docs/engineering/generated/*` via `npm.cmd run registry:docs`, verify `registry:validate` & `test:unit` exit `0`, and complete `docs/vendor-experience-redesign/00_INDEX.md` .. `13_FINAL_HANDOFF.md`.
