# 01 — Existing Vendor System Map & Vertical Architecture Trace

- **Repository:** `yamanalmasaleha-png/trukly-`
- **Branch / Baseline Commit:** `working/biteshark-vps` (`6d1e7e21b073aac79f9f8ae4a3f4cfa0715a500e`)
- **Audit Scope:** Pre-implementation code-intelligence investigation of BiteShark's vendor-facing operations, public discovery coupling, RBAC/preview rules, and database contracts.

---

## 1. Architectural & Governance Invariants Discovered

1. **Frozen Legacy Domain Route Manifest (`REGISTERED_DOMAIN_ROUTE_COUNT === 30`):**
   - `server/routes.js` explicitly imports exactly 30 domain handlers under `api/` (verified by `tests/listing-verification.cjs:443` and `tests/vps-platform-contract.test.cjs:30`).
   - Legacy `api/owner/*` routes use **Envelope Family B** (`200 {...}` bare JSON / `{ error }`).
   - All new governance, account, customer, and vendor-operations HTTP endpoints **must** be mounted through `isGovernanceApiPath(pathname)` in `server/admin-routes.js` (delegating to dedicated router/service modules such as `server/vendor-operations-routes.js` + `lib/vendor-operations.js`) using **Envelope Family A** (`{ ok: true, ... }` / `{ error, code }`) and `applyPrivateNoStoreHeaders(res)`.
2. **Immutable Applied Migrations (`001`–`030`):**
   - Migrations `001` through `030` (`030_audit_security_and_rls_hardening.sql`) are committed and immutable.
   - All schema additions must be placed in additive, N-1 rollback-safe `migrations/031_vendor_operations_and_saved_locations.sql` with `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY`, and explicit `GRANT` integration via `scripts/run-migrations.cjs`.
3. **Unfinished Design Style Guide Contract (`docs/engineering/style-guide/decisions.json`):**
   - `decisions.json` currently stands at `0 / 773` approved (`759` unanswered, `14` unconfirmed), and `tests/style-guide.test.cjs` enforces that `decisions.json` remains `100%` blank (`null`) until Matt and Yaman record explicit answers.
   - Visual styling for new vendor surfaces (`CMP-DOM-VENDOR-OPS`, `DEC-VNDOPS-*`) must inherit the calm Sonoma palette in `public/color-calm.css` (`--trk-paper`, `--trk-green`, `--trk-sage`, `--trk-border`, `--trk-rust`, `Fredoka` display + `DM Sans` body) and be documented as provisional.
4. **Public Branding & Script Hygiene (`tests/listing-verification.cjs:670-687`):**
   - Public client assets (`public/*.html`, `public/*.js`, `public/*.css`, `public/manifest.json`) are checked for zero user-facing `Truckly`/`Trukly` strings (legacy `localStorage` keys like `truckly_owner_truck_id` remain encapsulated in `public/app.js` for backward storage continuity) and `aria-label="BiteShark owner mode"` on `.topbar .brand`.
   - New scripts/stylesheets loaded by `public/index.html` must be added to `NO_CACHE_STATIC_FILES` in `server/app.js` and expose browser globals only under a single `biteshark*` namespace (`window.bitesharkVendorOps`).
5. **Baseline Code-Registry & Date-Fixture Drift Verified Against Source:**
   - Running `node tools/code-registry/cli.mjs validate` on baseline `6d1e7e2` fails digest validation (`b0177106... != 62a301ce...`) and flags `DRIFT:INVALID_WRITE_PAUSE_SCOPE:api/favorites/toggle.js#favorites` as a stale resolved baseline debt ID because commit `02e5e35` resolved `'favorites'` in `VALID_WRITE_PAUSE_SCOPES` without regenerating `docs/engineering/generated/*`.
   - `api/owner/schedule.js:22` calls `getPacificToday()` without forwarding `req._testNow`, causing `tests/p1-unified-discovery.integration.cjs:675` (which tests hardcoded date `2026-12-10` with `testNow: dec10MorningPst`) to fail once wall-clock date passed `2026-12-10`.

---

## 2. Vendor Capability Intelligence Matrix (13 Required Fields)

### 2.1 Vendor Access, Role Context & Returning Session Continuity

| Field | Verified Details |
|---|---|
| **Capability** | Authenticate vendor operators, load authorized vendor memberships, select managed business, and open Vendor Mode (`#ownerScreen`). |
| **Existing implementation** | Signed-in users authenticate via 6-digit email OTP (`/login.html` → `/api/auth/otp/start` + `/api/auth/otp/verify`). On `/` load, `auth-client.js` calls `/api/auth/me` and `role-experience.js` calls `/api/account/context`. However, `/` always boots onto `#discoverScreen` unless URL hash is `#owner` or `?viewpoint=vendor`. No `/vendor` route exists (`404` HTML fallback or missing route). `.topbar .brand` calls `showScreen('owner')` even for anonymous guests (rendering sample `"Maya R. (sample)"` / `"Ross Street, Downtown Santa Rosa"`). When `bs_start_pref === 'vendor'`, signed-out users are routed to `#vendorIntroScreen` (first-time onboarding) rather than sign-in/dashboard, and signed-in returning vendors still land on `#discoverScreen`. Selected vendor ID is stored in `localStorage['truckly_owner_truck_id']` and revalidated against `ownerAccess.vendors`. |
| **Interface** | `public/login.html`, `#welcomeScreen`, `#vendorIntroScreen`, `.topbar .brand`, `#profileDropdown`, `#ownerScreen`, `#ownerTruckSelect`, `#ownerModeBanner`. |
| **Symbols** | `syncAuthAndUserData`, `showScreen`, `loadOwnerDashboard`, `populateOwnerTruckSelect`, `selectOwnerTruck`, `persistSelectedOwnerTruck` (`public/app.js`); `refreshContext`, `evaluateInitialWelcomeAndDeepLinks`, `openVendorIntroScreen`, `renderProfileExtensions` (`public/role-experience.js`); `loadAccessContext` (`lib/authz.js`). |
| **Source files** | `server/app.js`, `server/auth-routes.js`, `server/admin-routes.js`, `lib/authz.js`, `public/auth-client.js`, `public/app.js`, `public/role-experience.js`, `public/manifest.json`. |
| **API contracts** | `GET /api/auth/me`, `POST /api/auth/otp/start`, `POST /api/auth/otp/verify`, `POST /api/auth/logout`, `GET /api/account/context` (Family A), `GET /api/owner/stats` (Family B). |
| **Data model** | `auth_users`, `auth_sessions`, `auth_otp_challenges`, `vendor_memberships` (`vendor_id`, `user_id`, `role IN ('owner','staff')`), `platform_roles`. |
| **Permissions** | Any verified 18+ session may query `/api/account/context`; `vendor_memberships` determines authorized businesses; server revalidates `truck_id` on every read/write. |
| **Dependencies** | Same-origin `biteshark_session` HttpOnly cookie, CSRF Origin/Sec-Fetch-Site validation (`lib/http-security.js`), PWA `manifest.json`. |
| **Tests** | `tests/listing-verification.cjs`, `tests/discovery-browser.e2e.cjs`, `tests/admin-portal-browser.e2e.cjs`, `tests/customer-onboarding-browser.e2e.cjs`. |
| **Reuse opportunity** | Reuse OTP auth, `biteshark_session`, `/api/account/context`, `truckly_owner_truck_id` persistence, and `server/app.js`'s `/profile` auth-redirect route pattern (`lines 1275–1342`). |
| **Required changes** | Add server-side `GET|HEAD /vendor` (and `/vendor/`) route redirecting unauthenticated users to `/login.html?next=%2Fvendor` and age-unassessed users to `/login.html?assess=1&next=%2Fvendor`; support `/vendor`, `#vendor`, `#owner`, and `?checkin=1` deep links; add 1-tap Topbar **"Vendor Hub"** button for authorized vendors; skip onboarding for returning vendors; hide single-vendor dropdown clutter while keeping multi-vendor switcher fast; replace confusing editable sample inputs for signed-out visitors on `/vendor` with an honest sign-in / claim gate while keeping legacy `loadOwnerDashboard()` preview unit test compatibility. |
| **Risk** | Must preserve `listing-verification.cjs:579-588` VM preview assertions and never trust client `localStorage` without server membership revalidation. |

---

### 2.2 Live Check-In, Location Publishing & Expiration

| Field | Verified Details |
|---|---|
| **Capability** | Publish or update the vendor's current operating location, optional GPS coordinates, open/closed status, hours, and shift expiration. |
| **Existing implementation** | Single card `"Live location"` inside `#ownerScreen` (`public/index.html:328-360`) exposes raw text input `#ownerLocation` (hardcoded HTML default `"Ross Street, Downtown Santa Rosa"`), two raw numeric coordinate inputs (`#ownerLat`, `#ownerLng`), a fixed 4-option `<select id="ownerLocationTtl">` (`2h`, `4h`, `8h`, `12h`), `"Use my current GPS"`, `"Update live location"` (`is_open: true`), `"Pause / close live status"`, and `"Share my spot"`. Note: `api/owner/location.js` **already** supports arbitrary ISO `expires_at` (`1..1440` min from `now`) in addition to `ttl_minutes` (`5..1440`), resets stale coordinates to `NULL`/`owner_text_only` when text-only location is sent, validates finite lat/lng bounds (`[-90,90]`, `[-180,180]`, rejecting `(0,0)`), and runs inside `withTransaction` with `reverifyVendorMembershipInTx(..., 'staff', { vendorLockMode: 'NO KEY UPDATE' })`. |
| **Interface** | `#ownerLocation`, `#ownerLat`, `#ownerLng`, `#ownerLocationTtl`, `#ownerUpdateLocationBtn`, `#ownerLocationMsg`, `.mini-map`. |
| **Symbols** | `loadOwnerLocation`, `fillOwnerGps`, `updateOwnerLocation`, `toggleOwnerOpenStatus`, `renderOwnerLocationSummary` (`public/app.js`); default handler in `api/owner/location.js`; `evaluateVendorDiscoveryRow` (`lib/discovery.js`). |
| **Source files** | `api/owner/location.js`, `lib/discovery.js`, `public/index.html`, `public/app.js`. |
| **API contracts** | `GET /api/owner/location?truck_id=<id>`, `POST /api/owner/location` (`{ truck_id, location, lat?, lng?, is_open?, opens_at?, closes_at?, ttl_minutes?, expires_at? }`). |
| **Data model** | `truck_settings` (`truck_id` PK, `location`, `lat`, `lng`, `location_source`, `location_accuracy`, `is_open`, `opens_at`, `closes_at`, `observed_at`, `expires_at`, `updated_by`, `updated_at`). |
| **Permissions** | `staff` or `owner` of target vendor (or `Admin: Top` with active `X-BiteShark-Act-On-Behalf: 1` + reason); blocked by `owner` write-pause, `vendor_access_suspended`, and `Admin: Mod` / read-only preview (`403 ADMIN_PREVIEW_READ_ONLY`). |
| **Dependencies** | `lib/discovery.js` (`truck_settings` outranks `owner_schedule` on `location`/`lat`/`lng` when `expires_at > now`, **but** `owner_schedule` for today outranks `truck_settings` on `open` hours!). |
| **Tests** | `tests/p1-unified-discovery.integration.cjs`, `tests/discovery-browser.e2e.cjs`, `tests/listing-verification.cjs`. |
| **Reuse opportunity** | Reuse `truck_settings` coordinate validation, `expires_at` support, `owner_gps` vs `owner_text_only` taxonomy, and Leaflet map assets when loaded. |
| **Required changes** | Build unified **Check-In Sheet/Workflow** (`Go live on BiteShark`) supporting explicit GPS, Saved Locations, Recent Location, Today's Scheduled Stop, Sonoma town/address lookup + draggable map pin (when map loaded), and manual text fallback (with raw coordinates tucked into an optional `<details>` disclosure); add optional `location_note` and `service_status` on `truck_settings`; integrate today's hours & automatic shift-end expiration; coordinate `truck_settings` + today's `owner_schedule` atomically in `POST /api/vendor/checkin`. |
| **Risk** | Never fabricate coordinates for text-only check-ins; never auto-prompt browser GPS on dashboard load; clamp `expires_at` within `[now + 5m, now + 24h]`. |

---

### 2.3 Operating Status, Service Lifecycle & Event Booking Coupling

| Field | Verified Details |
|---|---|
| **Capability** | Manage daily service lifecycle (`Serving`, `Opening soon`, `Paused`, `Sold out`, `Ended`, `Expired`) independently of future private-event catering availability. |
| **Existing implementation** | Two separate mechanisms collide: (1) `#ownerIsOpen` checkbox in Schedule card is labeled `"Open & bookable — Mark unavailable to block event requests on this date"` and posts `owner_schedule.status = 'unavailable'`, which **both** marks the truck closed in discovery AND blocks private-event inquiries in `api/bookings/create.js:261`, `api/trucks/availability.js:105`, and `api/owner/requests.js:89`; (2) `toggleOwnerOpenStatus(false)` sets `truck_settings.is_open = false`, **but** if an `owner_schedule` row with `status = 'scheduled'` exists for today, `evaluateSchedulePrecedence()` (`lib/discovery.js:285-307`) short-circuits at Step 3 and keeps showing the vendor as **`● Open`** to customers! Meanwhile `owner_profiles.accepting_bookings` globally toggles catering inquiries in the Profile modal (`owner` only). |
| **Interface** | `#ownerStatusPill`, `#ownerIsOpen`, `toggleOwnerOpenStatus(false)` button, `#ownerAcceptingBookings` in `#ownerProfileModal`. |
| **Symbols** | `evaluateSchedulePrecedence`, `evaluateVendorDiscoveryRow` (`lib/discovery.js`); `toggleOwnerOpenStatus`, `saveOwnerSchedule`, `updateOwnerStatusPill` (`public/app.js`). |
| **Source files** | `lib/discovery.js`, `api/owner/location.js`, `api/owner/schedule.js`, `api/bookings/create.js`, `api/trucks/availability.js`, `api/owner/requests.js`, `public/app.js`. |
| **API contracts** | `POST /api/owner/location`, `POST /api/owner/schedule`, `POST /api/owner/profile`, `GET /api/trucks/availability`. |
| **Data model** | `truck_settings.is_open`, `owner_schedule.status` (`'scheduled' | 'unavailable'`), `owner_profiles.accepting_bookings`. |
| **Permissions** | Daily service lifecycle (`staff`+); global `accepting_bookings` (`owner` only). |
| **Dependencies** | `#openNow` discovery filter (`t.open`), `.card-status-pill` (`● OPEN`, `◐ EST. OPEN`, `Closed`), `#detailModal` truth card, `/api/schedule/today`, `/api/bookings/create`. |
| **Tests** | `tests/p1-unified-discovery.integration.cjs` (Sections 5a–5e), `tests/backend-hardening.integration.cjs`. |
| **Reuse opportunity** | Keep `evaluateSchedulePrecedence` backward-compatible for all existing `owner_schedule` and `truck_settings` fixtures while adding explicit live lifecycle awareness (`service_status`: `'serving' | 'opening_later' | 'paused' | 'sold_out' | 'ended'`) and `catering_unavailable` decoupling. |
| **Required changes** | Add `service_status` + `location_note` to `truck_settings` and `catering_unavailable` / `walkup_closed` semantics so: (a) a live `paused`, `sold_out`, or `ended` transition observed **at or after** today's `owner_schedule.updated_at` (or coordinated via `POST /api/vendor/service-status`) immediately marks the vendor closed to walk-up customers without blocking private-event bookings unless requested; (b) `5c` in `p1-unified-discovery.integration.cjs` (where `owner_schedule` is posted *after* an older `17:00Z` paused `truck_settings`) continues to pass! |
| **Risk** | High regression sensitivity in `lib/discovery.js`; must run `tests/p1-unified-discovery.integration.cjs` after any precedence edit. |

---

### 2.4 Service Schedule, Saved Locations & Regular Weekly Hours

| Field | Verified Details |
|---|---|
| **Capability** | Publish date-specific stops/hours, manage recurring weekly defaults, and reuse saved/recent stops. |
| **Existing implementation** | `api/owner/schedule.js` stores one row per `(truck_id, service_date)` in `owner_schedule` (`service_date >= pacificToday`, `opens_at`, `closes_at`, `location`, `status`). `vendors.recurring_schedule` JSONB holds seed weekly hours (`{ days: ['Mon',...], opens, closes, label }`), evaluated at Step 5 of `evaluateSchedulePrecedence`, but vendors have **no UI or API** to edit their regular weekly hours, and **no saved locations table** exists (`vendor_saved_locations` is absent). |
| **Interface** | `#ownerScheduleDate`, `#ownerScheduleWeekday`, `#ownerOpensAt`, `#ownerClosesAt`, `#ownerIsOpen`, `#ownerSaveScheduleBtn`, `#ownerScheduleMsg`, `#ownerScheduleList`. |
| **Symbols** | `loadOwnerSchedule`, `renderOwnerScheduleList`, `syncOwnerScheduleInputsForDate`, `saveOwnerSchedule` (`public/app.js`); `api/owner/schedule.js`; `api/schedule/today.js`. |
| **Source files** | `api/owner/schedule.js`, `api/schedule/today.js`, `lib/discovery.js`, `lib/dates.js`, `public/app.js`. |
| **API contracts** | `GET /api/owner/schedule?truck_id=<id>`, `POST /api/owner/schedule`, `GET /api/schedule/today?date=YYYY-MM-DD`. |
| **Data model** | `owner_schedule` (`id`, `truck_id`, `service_date`, `opens_at`, `closes_at`, `location`, `status`, `updated_by`, `updated_at`), `vendors.recurring_schedule`. |
| **Permissions** | `staff`+ for `owner_schedule` and saved stops; `owner` (or `staff`+ for weekly hours — see security spec) scoped to `vendor_id`. |
| **Dependencies** | Check-in hours prepopulation, `/api/schedule/today`, customer discovery hours fallback. |
| **Tests** | `tests/p1-unified-discovery.integration.cjs`, `tests/listing-verification.cjs`. |
| **Reuse opportunity** | Reuse `owner_schedule` for Today's hours & Upcoming dated stops, and reuse `vendors.recurring_schedule` JSON shape via an additive `owner_profiles.regular_weekly_hours` JSONB column (or per-day schedule map) merged cleanly in `lib/discovery.js`. |
| **Required changes** | Create `vendor_saved_locations` table (with `FORCE ROW LEVEL SECURITY` keyed to `app.vendor_id`), add saved/recent location APIs & UI, build Schedule tab separating **Today's Hours**, **Upcoming Stops**, **Saved Spots**, **Regular Weekly Hours**, and **Private Event Booking Availability**. |
| **Risk** | Ensure `America/Los_Angeles` date validation (`lib/dates.js`) and overnight hours (`closes_at <= opens_at`) remain consistent. |

---

### 2.5 Location Sharing, Marketing Kit & Customer Listing Preview

| Field | Verified Details |
|---|---|
| **Capability** | Share live spot link/text with customers, copy social captions, download promotional SVG poster, and preview customer-facing listing. |
| **Existing implementation** | `shareOwnerLocation()` (`public/app.js:3380`) shares/copies deep link `${origin}/?truck=${encodeURIComponent(ownerTruckId)}` (`/?truck=<id>` is handled on startup to open vendor detail!). `public/smart.js:735-895` (`openOwnerMarketingKit`, `renderMarketingKit`, `copyMarketingText`, `downloadMarketingCard`) injects `#ownerMarketingCard` into `.owner-grid` with a live SVG promo card, social caption, and listing link. No dedicated in-hub Customer Listing Preview exists (vendors must leave `#ownerScreen` to `#discoverScreen` and search for themselves). |
| **Interface** | `"Share my spot"` button, `#ownerMarketingCard`, `#marketingModal`. |
| **Symbols** | `shareOwnerLocation`, `cardHTML`, `openDetail` (`public/app.js`); `injectOwnerMarketingCard`, `openOwnerMarketingKit`, `renderMarketingKit`, `downloadMarketingCard` (`public/smart.js`). |
| **Source files** | `public/app.js`, `public/smart.js`. |
| **API contracts** | Client-side generation from authoritative `/api/trucks` + `/api/vendor/operations` projection; deep link `/?truck=<vendor_id>`. |
| **Data model** | Reads evaluated discovery projection (`name`, `cuisine`, `location`, `hours`, `open`, `schedule_status`, `verified`). |
| **Permissions** | Available to `owner`, `staff`, and read-only preview. |
| **Dependencies** | `/?truck=<id>` URL deep-link handler in `public/app.js`. |
| **Tests** | Verified via browser E2E. |
| **Reuse opportunity** | Directly reuse `shareOwnerLocation()`, `openOwnerMarketingKit()`, `cardHTML(t)`, and `openDetail(ownerTruckId)` so preview uses canonical customer rendering with zero drift! |
| **Required changes** | Place 1-tap **Share my spot** & **Preview customer listing** directly on the **Today** dashboard (rendering live canonical `cardHTML(t)` + 1-tap full detail modal), and house `#ownerMarketingCard` cleanly inside the **Customers** tab. |
| **Risk** | Keep `/?truck=<id>` deep-link handling intact so shared links always open the target vendor's detail modal for customers. |

---

### 2.6 Pickup Pager Kitchen Queue

| Field | Verified Details |
|---|---|
| **Capability** | Issue guest pickup pagers (`#104`), track waiting/ready states, send Web Push / live-poll ready alerts, and test via guided demo. |
| **Existing implementation** | `public/pager.js` implements both a guided customer-safe demo (`startOneTapPagerDemo`) and the real authorized kitchen queue (`#kitchenPanel`, `createPagerOrder` → `POST /api/pager/create`, `loadKitchen` → `GET /api/pager/staff`, `kitchenUpdate` → `POST /api/pager/update`). Currently `#kitchenPanel` sits buried mid-page in `.owner-grid` alongside a prominent `"▶ Try sample alert"` demo button that visually competes with real ticket creation. Web Push availability depends on `/api/pager/push-config` (`BITESHARK_PUSH_PROVIDER_MODE`); when disabled, pagers still work via live status polling on `/api/pager/order`. |
| **Interface** | `#kitchenPanel`, `#pagerVendor`, `#pagerCreateForm`, `#pagerTicket`, `#pagerCustomer`, `#pagerNote`, `#pagerCreateButton`, `#pagerCreatedShare`, `#kitchenQueue`, `#pagerModal`. |
| **Symbols** | `createPagerOrder`, `loadKitchen`, `kitchenUpdate`, `openCreatedPager`, `copyCreatedPager`, `startOneTapPagerDemo` (`public/pager.js`). |
| **Source files** | `public/pager.js`, `api/pager/create.js`, `api/pager/staff.js`, `api/pager/update.js`, `api/pager/order.js`, `api/pager/push-config.js`, `lib/feature-controls.js`. |
| **API contracts** | `GET /api/pager/staff?truck_id=<id>`, `POST /api/pager/create`, `POST /api/pager/update` (`ready` / `picked_up` / `cancelled`), `GET /api/pager/push-config`. |
| **Data model** | `pickup_orders`, `pager_push_subscriptions`, `pager_notification_deliveries` (RLS enforced). |
| **Permissions** | `staff`+ for `create`, `staff`, and `update`; gated by `pickup_pager` and `web_push_notifications` feature flags (`lib/feature-controls.js`). |
| **Dependencies** | `public/sw.js` push handler, `feature_flags`. |
| **Tests** | `tests/pager-demo.test.cjs`, `tests/pager-notifications.integration.cjs`, `tests/pager-notifications-browser.e2e.cjs`, `tests/feature-controls-browser.e2e.cjs`. |
| **Reuse opportunity** | Preserve `#kitchenPanel` and all `pager.js` DOM IDs/handlers intact! |
| **Required changes** | Surface an immediate **Active Pickup Queue** shortcut badge on **Today** (1 tap jumps to Kitchen Queue in **Customers** tab), visually separate the real authorized kitchen queue from the tucked-away `"Practice with demo pager"` disclosure, and display honest push-vs-live-page delivery status from `/api/pager/push-config`. |
| **Risk** | Do not rename `#kitchenPanel`, `#pagerCreateForm`, `#pagerTicket`, `#pagerCreateButton`, or `#kitchenQueue` (used by `pager-notifications-browser.e2e.cjs`). |

---

### 2.7 Event Catering Inquiries

| Field | Verified Details |
|---|---|
| **Capability** | Review incoming private-event catering inquiries (`pending`, `accepted`, `declined`) and accept or decline requests. |
| **Existing implementation** | `#ownerRequests` card (`public/index.html:386-399`) + 3 large stat tiles at the very top of `#ownerScreen` (`Total inquiries`, `Awaiting reply`, `Accepted events` — occupying prime above-the-fold mobile real estate even when `0` pending!). `api/owner/requests.js` (`POST`) is **`owner`-only** (staff gets `403` on decisions, `staff`+ can `GET` list). Accepting an inquiry checks `owner_schedule.status !== 'unavailable'` on `event_date`. |
| **Interface** | `.owner-stats` (`#statTotalRequests`, `#statPendingRequests`, `#statAcceptedRequests`), `.requests-card`, `.request-tabs`, `#ownerRequestCount`, `#ownerRequests`. |
| **Symbols** | `loadOwnerStats`, `loadOwnerRequests`, `setOwnerRequestFilter`, `renderOwnerRequests`, `handleRequest` (`public/app.js`). |
| **Source files** | `api/owner/stats.js`, `api/owner/requests.js`, `api/owner/bookings.js`, `public/app.js`. |
| **API contracts** | `GET /api/owner/stats?truck_id=<id>`, `GET|POST /api/owner/requests`, `GET /api/owner/bookings`. |
| **Data model** | `bookings` (`id` UUID, `truck_id`, `event_type`, `event_date`, `guest_count`, `location`, `note`, `package_id`, `package_name`, `package_price`, `status`, `updated_by`). |
| **Permissions** | Read: `staff`+; Accept/Decline (`POST /api/owner/requests`): **`owner` only** (staff sees read-only status, enforced on both client & server); gated by `event_bookings` feature flag and `bookings_restricted`. |
| **Dependencies** | Customer `#bookingsScreen`, `owner_profiles.accepting_bookings`, `owner_schedule`. |
| **Tests** | `tests/listing-verification.cjs`, `tests/backend-hardening.integration.cjs`. |
| **Reuse opportunity** | Reuse `api/owner/requests`, `api/owner/stats`, and `handleRequest()`. |
| **Required changes** | Move full Event Inquiries inbox & 3 inquiry counters into the **Customers** tab (removing the 3 giant catering stat tiles from above the fold on **Today**!), while showing a real **Pending Inquiries** shortcut pill/card on **Today** whenever `pending > 0` (or clean `0 pending` shortcut). |
| **Risk** | Keep `#statTotalRequests`, `#statPendingRequests`, `#statAcceptedRequests`, `#ownerRequests`, and `#ownerRequestCount` in the DOM so `listing-verification.cjs` continues passing. |

---

### 2.8 Business Profile, Menu Photos, Team Management & Support

| Field | Verified Details |
|---|---|
| **Capability** | Edit business display name/cuisine/description/booking toggle, preview menu photos, manage team members & staff invitations, view restriction alerts, and contact vendor support. |
| **Existing implementation** | `#ownerProfileModal` posts to `POST /api/owner/profile` (`owner` only; blocks `verified`/`photo_rights_verified` self-elevation). Menu Photos card (`#ownerPhotoGrid`) previews uploaded image in device memory only (`FileReader` data URL, never uploaded to server, honest toast about photo rights review). `public/role-experience.js` dynamically injects `#ownerTeamCard` (owner-only staff invitations `/api/vendor/invitations` & member removal `/api/vendor/team/remove`), `#ownerSupportCard` (`openSupportIssuesModal({ roleContext: 'vendor', vendorId })`), and `#ownerRestrictionBanner`. `#ownerModerationCard` is hidden unless `is_platform_admin || is_moderator`. |
| **Interface** | `#ownerEditProfileBtn`, `#ownerProfileModal`, `#ownerPhotoGrid`, `#ownerTeamCard`, `#ownerSupportCard`, `#ownerRestrictionBanner`, `#ownerModerationCard`. |
| **Symbols** | `openOwnerProfileModal`, `saveOwnerProfile`, `previewUpload` (`public/app.js`); `syncVendorHubCards`, `loadOwnerTeamList`, `openSupportIssuesModal` (`public/role-experience.js`). |
| **Source files** | `api/owner/profile.js`, `server/admin-routes.js` (`/api/vendor/*`), `public/app.js`, `public/role-experience.js`. |
| **API contracts** | `GET|POST /api/owner/profile`, `GET /api/vendor/team`, `POST /api/vendor/team/remove`, `POST /api/vendor/invitations`, `POST /api/vendor/invitations/revoke`, `GET|POST /api/support/issues`. |
| **Data model** | `owner_profiles`, `vendors`, `vendor_memberships`, `role_invitations`, `support_issues`, `support_issue_messages`. |
| **Permissions** | Profile edit & Team management: **`owner` only** (staff sees read-only notice on profile & `#ownerTeamCard` is hidden for staff); Support ticket creation: `staff`+ (`vendor` context). |
| **Dependencies** | `audit_logs`, `feature_flags` (`support_submissions`, `feedback_submissions`). |
| **Tests** | `tests/invitation-workflow-browser.e2e.cjs`, `tests/support-feedback-browser.e2e.cjs`, `tests/admin-portal-browser.e2e.cjs`. |
| **Reuse opportunity** | Keep all existing modals and endpoints; organize cleanly into the **Business** tab (with a persistent compact Help link also reachable from the Vendor header). |
| **Required changes** | Group Profile summary + Edit button, Menu Photos (with explicit device-only / photo-rights explanation), `#ownerTeamCard` (owner-only), `#ownerSupportCard`, and `#ownerModerationCard` (moderators/admins only) inside the **Business** tab; ensure `#ownerRestrictionBanner` stays visible across all tabs at the top of `#ownerScreen`! |
| **Risk** | Preserve `#ownerTeamCard` and `#ownerSupportCard` injection hooks in `role-experience.js` so existing invitation & support E2E tests find them seamlessly. |

---

### 2.9 Administrator Read-Only Vendor Preview & Top Admin Act-on-Behalf

| Field | Verified Details |
|---|---|
| **Capability** | Allow `Admin: Mod` and `Admin: Top` to inspect any vendor's dashboard in strictly read-only preview (`/?viewpoint=vendor&vendor_id=<id>#owner`), and allow `Admin: Top` exclusively to enter audited Act-on-Behalf mode. |
| **Existing implementation** | `lib/authz.js` (`authorizeVendorTarget`, `reverifyVendorMembershipInTx`) returns `403 { code: 'ADMIN_PREVIEW_READ_ONLY' }` for any platform admin without direct `vendor_memberships` unless `ctx.isTopAdmin && req.headers['x-biteshark-act-on-behalf'] === '1'` with a reason (`>= 8` chars). `public/role-experience.js` renders `#bitesharkViewpointBanner`, intercepts `window.fetch` to block write requests client-side during read-only preview (or attach `X-BiteShark-Act-On-Behalf` + `X-BiteShark-Act-Reason` for Top Admin AoB), and runs `applyVendorReadOnlyLock()` disabling buttons/inputs inside `#ownerScreen`. |
| **Interface** | `#bitesharkViewpointBanner`, `applyVendorReadOnlyLock()` in `#ownerScreen`. |
| **Symbols** | `authorizeVendorTarget`, `authorizeVendorScope`, `reverifyVendorMembershipInTx` (`lib/authz.js`); `renderViewpointBanner`, `applyVendorReadOnlyLock`, `enterTopAdminActOnBehalf` (`public/role-experience.js`). |
| **Source files** | `lib/authz.js`, `server/admin-routes.js`, `public/role-experience.js`. |
| **API contracts** | `GET /api/admin/vendor-preview?vendor_id=<id>`, all `/api/owner/*` and `/api/vendor/*` routes. |
| **Data model** | `platform_roles`, `audit_logs` (`action_type`, `actor_user_id`, `act_on_behalf`, `reason`). |
| **Permissions** | `Admin: Mod` = strictly read-only (`403 ADMIN_PREVIEW_READ_ONLY` on every POST/PUT/PATCH/DELETE); `Admin: Top` = read-only by default, audited write access only when AoB explicitly enabled with reason. |
| **Dependencies** | Global `window.fetch` wrapper in `role-experience.js`, server-side `authorizeVendorTarget` + `reverifyVendorMembershipInTx`. |
| **Tests** | `tests/admin-governance.integration.cjs`, `tests/admin-portal-browser.e2e.cjs`. |
| **Reuse opportunity** | Route **every** new `/api/vendor/*` endpoint through `loadAccessContext` + `authorizeVendorTarget` + `reverifyVendorMembershipInTx` + `recordAuditLog`, and mark non-mutating UI tab/preview toggles with `data-rx-allow-readonly="1"` so admins in read-only preview can switch between `Today`, `Schedule`, `Customers`, and `Business` tabs while all mutation controls remain locked! |
| **Required changes** | Update `applyVendorReadOnlyLock()` (or use `data-rx-allow-readonly="1"`) so read-only preview admins can navigate the 4 vendor tabs and open the read-only Customer Listing Preview, while every check-in, status, schedule, location, ticket, inquiry, profile, and team mutation control is disabled client-side AND rejected `403 ADMIN_PREVIEW_READ_ONLY` server-side. |
| **Risk** | Critical security invariant — must verify with dedicated integration + browser E2E tests that zero new `/api/vendor/*` mutations bypass `ADMIN_PREVIEW_READ_ONLY`. |

---

### 2.10 Quick Announcements & Vendor Analytics (Infrastructure Assessment)

| Field | Verified Details |
|---|---|
| **Capability** | Operational quick announcements (§15) and vendor performance analytics (§16). |
| **Existing implementation** | **Quick Announcements:** `community_posts` (`api/community/create.js`) is a neighborhood customer feed (`spot_tip`, `hidden_gem`, `event_buzz`, `question`), not a vendor-attributed operational alert banner on discovery cards; `listing-highlights.js` is static curated copy; push notifications in `api/pager/*` are strictly per-ticket Web Push subscriptions (no follower broadcast push infrastructure exists). However, a concise **live operational note** (`truck_settings.location_note`, e.g., `"Parked on 4th St side · Fresh birria batch ready"` or `"Sold out of quesabirria"` up to 160 chars) **can** be safely stored on `truck_settings`, displayed on the live status/detail card, and updated in 1 tap without inventing a second moderation/broadcast notification system! Full push/follower promotional broadcasts are **Deferred**. **Vendor Analytics:** Zero listing-view, direction-click, or search-impression event tables exist (`bookings` and `pickup_orders` counts exist, plus `favorites` count in `favorites` table). Per §16, we must **never** fabricate metrics; we display only real operational counts (active tickets, real inquiry counts) and document the future privacy-preserving analytics plan in `12_DEFERRED_FEATURES_AND_ROADMAP.md`. |
| **Interface** | Live check-in/service `location_note` quick-chip presets + custom note (`<= 160` chars) on Today/Check-in; full broadcast announcements & analytics dashboards deferred. |
| **Symbols** | `evaluateVendorDiscoveryRow` (`lib/discovery.js`), `openDetail` (`public/app.js`). |
| **Source files** | `lib/vendor-operations.js`, `lib/discovery.js`, `public/vendor-ops.js`, `docs/vendor-experience-redesign/12_DEFERRED_FEATURES_AND_ROADMAP.md`. |

---

## 3. Complete Vertical Path Traces

### 3.1 Vertical Trace: Vendor Check-In ("Go live on BiteShark")
1. **UI Trigger:** Vendor taps **`📍 I'm here — Check in`** on `#vendorTabToday` → opens Check-In sheet (`#vendorCheckinModal`), selects a saved spot / explicit GPS / manual description, confirms pre-populated today's hours (`opens_at`, `closes_at`, mode `serving_now` or `opening_later`), optionally checks `Remember this spot`, and taps **`Go live on BiteShark`**.
2. **Client Handler:** `window.bitesharkVendorOps.submitCheckin()` validates non-empty location (`>= 2` chars) and `HH:MM` hours, locks button (`aria-busy="true"`, `disabled`), and sends `POST /api/vendor/checkin` (`credentials: 'same-origin'`, `Content-Type: application/json`).
3. **HTTP & Security Middleware (`server/app.js`):** Verifies CSRF (`Origin` / `Sec-Fetch-Site`), parses bounded JSON body (`<= 32 KB`), resolves `biteshark_session` cookie into `req.user`, binds RLS session context via `packages/runtime-adapter`.
4. **Route & Authorization (`server/vendor-operations-routes.js` → `lib/vendor-operations.js`):**
   - Calls `applyPrivateNoStoreHeaders(res)` and checks `isWritePaused('owner')` + `isFeatureEnabled('vendor_checkin')` (if applicable).
   - Calls `loadAccessContext(req, auth, db)` and `authorizeVendorTarget(ctx, vendorId, 'staff', db)` (enforces `401` unauth, `403` cross-vendor, `403 ADMIN_PREVIEW_READ_ONLY` for Mod/Top preview without AoB, `403 VENDOR_ACCESS_SUSPENDED`).
   - Validates location (`2..160` chars), optional `location_note` (`<= 160` chars), finite coordinate pair bounds (`lat ∈ [-90,90]`, `lng ∈ [-180,180]`, rejects `(0,0)` and partial coord), `opens_at`/`closes_at` (`HH:MM`), and computes shift-aligned `expires_at` in `America/Los_Angeles` clamped to `[now + 5m, now + 24h]`.
5. **Database Transaction (`withTransaction`):**
   - Calls `reverifyVendorMembershipInTx(tx, ctx, vendorId, 'staff', { vendorLockMode: 'NO KEY UPDATE' })`.
   - Sets `SELECT set_config('app.vendor_id', $1, true)` for RLS on `vendor_saved_locations`.
   - Upserts `truck_settings` (`location`, `lat`, `lng`, `location_source`, `location_accuracy`, `is_open`, `service_status`, `location_note`, `opens_at`, `closes_at`, `observed_at = now`, `expires_at`, `updated_by`, `updated_at = now`).
   - Synchronizes today's `owner_schedule` row (`service_date = pacificToday`) so `opens_at`, `closes_at`, `location`, and `status = 'scheduled'` (preserving `catering_unavailable` if previously set!) agree with live service and never produce a Step-3 vs Step-4 `evaluateSchedulePrecedence` contradiction.
   - If `remember_location` is true (or `saved_location_id` was used), inserts/updates `vendor_saved_locations` (`last_used_at = now`, `use_count + 1`).
   - Writes `audit_logs` entry via `recordAuditLog(tx, authz, { actionType: 'vendor.checkin.publish', targetVendorId: vendorId, metadata })`.
6. **Discovery Projection & Customer Presentation:**
   - Returns authoritative `{ ok: true, operations }` snapshot including `evaluateVendorDiscoveryRow(...)` projection.
   - Client refreshes local catalog (`/api/trucks?fresh=1`, bumping `catalog_version` ETag), updates **Today** active service card from server response, and offers 1-tap **Share my spot**.
   - Customers loading `/api/trucks`, `/api/trucks/[id]`, `/api/trucks/search`, `/api/schedule/today`, `#truckCards`, `#openNow` filter, and Leaflet map pins immediately see confirmed **`● OPEN`**, exact location, hours, and verified/text-only pin accuracy.

### 3.2 Vertical Trace: Daily Lifecycle Transitions (Pause, Sold Out, Change Hours, End Service)
1. **UI Trigger:** From active **Today** card, vendor taps **`Pause`**, **`Sold out`**, **`Resume`**, **`Change hours`**, or **`End service`** (2-step confirmation).
2. **Server Transaction (`POST /api/vendor/service-status`):**
   - Re-verifies `staff`+ membership under `FOR NO KEY UPDATE` lock.
   - Updates `truck_settings` (`is_open`, `service_status`, `expires_at` — expiring live pin immediately on `end_service` while preserving saved spots & future `owner_schedule` rows).
   - Coordinates today's walk-up schedule state (`owner_schedule.walkup_status` / `truck_settings.service_status` precedence) **without** setting `catering_unavailable = true`, so private event booking availability on future dates (and `owner_profiles.accepting_bookings`) remains completely untouched.
   - Records `audit_logs` (`vendor.service.status_change`).
3. **Customer Impact:** `evaluateVendorDiscoveryRow` immediately returns `open: false` (for `paused`, `sold_out`, `ended`) with clear customer-facing status (`Paused`, `Sold out today`, `Closed`), removing the vendor from `#openNow` filter results while preserving their permanent catalog profile and future schedule stops.

### 3.3 Vertical Trace: Schedule & Private Event Booking Decoupling
1. **Walk-up Schedule (`POST /api/owner/schedule` & `/api/vendor/weekly-hours`):** Updates date-specific stops (`owner_schedule`) or recurring weekly defaults (`owner_profiles.regular_weekly_hours`).
2. **Private Event Availability:** Global catering intake is controlled by `owner_profiles.accepting_bookings` (`owner`-only toggle surfaced clearly on Schedule & Business Profile), and date-specific event blackout is controlled explicitly (`owner_schedule.catering_unavailable` / `"Block private event requests on this date"`), decoupled from whether the truck is currently serving walk-up customers today.
3. **Customer Booking Path:** `GET /api/trucks/availability` and `POST /api/bookings/create` check `vendor.event_bookable`, `owner_profiles.accepting_bookings`, platform restrictions, and date-level catering unavailability (`status === 'unavailable' || catering_unavailable === true`).
