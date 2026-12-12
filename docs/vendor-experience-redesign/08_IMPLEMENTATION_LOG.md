# 08 — Phased Implementation & Engineering Decision Log

- **Repository:** `yamanalmasaleha-png/trukly-` (`working/biteshark-vps`)
- **Baseline Commit:** `6d1e7e21b073aac79f9f8ae4a3f4cfa0715a500e`

---

## 1. Chronological Phase Execution Log

### Phase A — Code Intelligence, Live Browser Baseline & Integration Planning
1. Consulted canonical engineering docs (`AGENTS.md`, `START-HERE.md`, `ARCHITECTURE.md`, `FRONTEND-MAP.md`, `BACKEND-MAP.md`, `API-CONTRACTS.md`, `DATA-MODEL.md`, `MIGRATIONS.md`, `AUTH-AND-PERMISSIONS.md`, `KNOWN-DRIFT.md`, `style-guide/COMPLETION-REMINDER.md`) and generated inventories (`SYMBOL-INDEX.md`, `FRONTEND-INVENTORY.md`, `ROUTE-INVENTORY.md`, `SCHEMA-INVENTORY.md`, `CONTRACTS-CATALOG.md`, `DRIFT-REPORT.md`).
2. Launched standalone `server/index.js` + disposable PostgreSQL 19 + Headless Chrome to capture 11 live baseline screenshots (`screenshots/before/01..11`) and quantitative fold measurements (`02_BASELINE_UI_AUDIT.md`), proving **zero** daily operational controls appeared above the fold on any viewport (`Location` CTA buried at `Y = 2,265px` on `360×800`).
3. Authored `01_EXISTING_SYSTEM_MAP.md`, `02_BASELINE_UI_AUDIT.md`, `03_FEATURE_INTEGRATION_MATRIX.md`, and `04_IMPLEMENTATION_PLAN.md` before changing runtime code.

### Phase B — Additive Schema (`031`) & Vendor Operations Service Layer
1. Created [`migrations/031_vendor_operations_and_saved_locations.sql`](../../migrations/031_vendor_operations_and_saved_locations.sql) adding `vendor_saved_locations` (`ENABLE` + `FORCE ROW LEVEL SECURITY` keyed to `app.vendor_id` / `app.admin_internal`), `truck_settings.service_status` + `location_note`, `owner_schedule.catering_unavailable`, and `owner_profiles.regular_weekly_hours`.
2. Created [`lib/vendor-operations.js`](../../lib/vendor-operations.js) and [`server/vendor-operations-routes.js`](../../server/vendor-operations-routes.js), mounted via `VENDOR_OPERATIONS_PATHS` in [`server/admin-routes.js`](../../server/admin-routes.js) so `REGISTERED_DOMAIN_ROUTE_COUNT === 30` in `server/routes.js` remained untouched.
3. Extended [`lib/discovery.js`](../../lib/discovery.js) (`evaluateSchedulePrecedence` + `evaluateVendorDiscoveryRow` + `42703` N-1 schema fallback) so live lifecycle transitions (`serving`, `opening_later`, `paused`, `sold_out`, `ended`), `location_note`, and `regular_weekly_hours` project consistently to all customer discovery endpoints and cards.
4. Decoupled walk-up closure from private-event catering blocks across [`api/owner/schedule.js`](../../api/owner/schedule.js), [`api/bookings/create.js`](../../api/bookings/create.js), and [`api/trucks/availability.js`](../../api/trucks/availability.js), and forwarded `req._testNow` in `api/owner/schedule.js` to restore date-independent determinism in `tests/p1-unified-discovery.integration.cjs`.

### Phase C & D — 4-Tab Vendor Operations Hub, Signature Check-In & Lifecycle Controls
1. Built [`public/vendor-ops.js`](../../public/vendor-ops.js) (`window.bitesharkVendorOps`) and [`public/vendor-ops.css`](../../public/vendor-ops.css), registered in [`public/index.html`](../../public/index.html) and `NO_CACHE_STATIC_FILES` in [`server/app.js`](../../server/app.js).
2. Reorganized `#ownerScreen` into 4 accessible ARIA tabs (`Today`, `Schedule`, `Customers`, `Business`) with `>= 48px` touch targets, roving arrow-key navigation, and hidden customer `.bottom-nav`, while preserving all legacy DOM IDs (`#ownerLocation`, `#ownerScheduleForm`, `#kitchenPanel`, `#ownerRequests`, `#ownerTeamCard`, `#ownerSupportCard`, `#ownerMarketingCard`, `#ownerModerationCard`).
3. Built `#vendorCheckinModal` (explicit GPS tap + Sonoma spot/saved-spot search + optional Leaflet draggable pin + calm manual text fallback + operational spot notes + integrated Today's hours + shift-aligned expiration + *Remember this spot* + failure-preserving retry) and `#vendorHoursModal` (`<= 10s` quick hours adjustment).
4. Ensured `/?spot=<vendor_id>` share links bypass stale client `localStorage` and 15-second HTTP `max-age` caches via `refreshDiscoveryCatalog({ fresh: Boolean(directSpotQueryId) })` in [`public/app.js`](../../public/app.js) so customers opening a newly shared vendor spot link immediately see the live location and note.

### Phase E & F — `/vendor` Continuity, PWA Shortcuts, Staff & Admin Preview Polish
1. Added `GET|HEAD /vendor` (and `/vendor/`) in [`server/app.js`](../../server/app.js) (`302 /login.html?next=%2Fvendor` when signed out, `no-store` + `noindex` when authenticated, `Disallow: /vendor` in `/robots.txt`) and PWA shortcuts (`Vendor Operations`, `Quick Check-In`) in [`public/manifest.json`](../../public/manifest.json).
2. Updated [`public/role-experience.js`](../../public/role-experience.js), [`public/app.js`](../../public/app.js), and [`public/smart.js`](../../public/smart.js) to provide a 1-tap Topbar **Vendor Hub** button for authorized vendors, skip onboarding re-loops for returning operators, synchronize `Admin: Mod` / `Admin: Top` read-only vendor preview (`?viewpoint=vendor&vendor_id=<id>`) to the actual target vendor instead of `Mitote Food Park` sample fallback, and switch cleanly to the **Customers** tab when opening Marketing Kit or Pickup Pager shortcuts.
3. Inspected all 18 rendered PNG screenshots visually (`11_SCREENSHOT_INDEX.md`) and resolved two visual layout subtleties discovered directly in screenshots:
   - Switched `.vops-tabs` from fixed equal-fourth `grid-template-columns: repeat(4, minmax(0, 1fr))` to `display: flex` (`.vops-tab { flex: 1 1 auto }`) so `Customers` never truncates to `Custo...` when the unread inquiry/pager badge (`1` / `2`) appears on `360px`–`390px` mobile screens.
   - Styled `#ownerScreen` and vendor modal `<label>` captions with `display: block` + block child inputs so required asterisks (`<span aria-hidden="true">*</span>`) stay inline with their label text rather than wrapping onto a separate grid row.

### Phase G — Verification, Code-Intelligence Indexing & Documentation Package
1. Registered `server/vendor-operations-routes.js` and `lib/vendor-operations.js` authorization helpers in [`tools/code-registry/backend-db-analyzer.mjs`](../../tools/code-registry/backend-db-analyzer.mjs), added `CTR-VENDOR-DAILY-OPERATIONS` to [`docs/engineering/contracts/shared-contracts.json`](../engineering/contracts/shared-contracts.json) and `vendor_daily_operations_companion` to [`docs/engineering/contracts/canonical-components.json`](../engineering/contracts/canonical-components.json), updated canonical engineering handbooks, and regenerated `docs/engineering/generated/*`.
2. Executed full PostgreSQL integration, Headless Chrome browser E2E, offline unit, style-guide, and code-registry validation suites (`09_BROWSER_TEST_REPORT.md` & `10_REGRESSION_TEST_REPORT.md`).
