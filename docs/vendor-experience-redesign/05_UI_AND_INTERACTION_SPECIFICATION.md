# 05 — UI, Information Architecture & Interaction Specification

- **Repository:** `yamanalmasaleha-png/trukly-` (`working/biteshark-vps`)
- **Primary Frontend Modules:** [`public/index.html`](../../public/index.html), [`public/vendor-ops.js`](../../public/vendor-ops.js), [`public/vendor-ops.css`](../../public/vendor-ops.css), [`public/app.js`](../../public/app.js), [`public/role-experience.js`](../../public/role-experience.js), [`public/manifest.json`](../../public/manifest.json)
- **Style Guide Alignment:** Provisional styling for `CMP-DOM-VENDOR-OPS` (`DEC-VNDOPS-*`) inheriting [`public/color-calm.css`](../../public/color-calm.css) tokens (`--trk-paper`, `--trk-green`, `--trk-sage`, `--trk-border`, `--trk-soft`, `--trk-rust`, `--cream`, `--ink`, `--muted`) and `Fredoka` / `DM Sans` typography while leaving [`docs/engineering/style-guide/decisions.json`](../engineering/style-guide/decisions.json) untouched (`0 / 773` approved, `null` values preserved).

---

## 1. Returning-Vendor Entry, Continuity & PWA Shortcuts

1. **Dedicated `/vendor` Route (`GET|HEAD /vendor` & `/vendor/` in `server/app.js`):**
   - Unauthenticated requests redirect (`302`) to `/login.html?next=%2Fvendor` (preserving allowed safe query keys `checkin=1`, `tab=today|schedule|customers|business`, and `vendor_id=<slug>`).
   - Authenticated sessions pending the `14+` age gate redirect (`302`) to `/login.html?assess=1&next=%2Fvendor`.
   - Eligible authenticated sessions receive `public/index.html` with `Cache-Control: private, no-store, max-age=0` and `X-Robots-Tag: noindex, nofollow, noarchive` (`/robots.txt` includes `Disallow: /vendor`).
2. **Zero Onboarding Re-Loops for Returning Operators:**
   - Authorized operators (`ctx.memberships.length > 0`) bypass `#welcomeScreen` and `#vendorIntroScreen` when arriving on `/vendor`, `/#vendor`, `/#owner`, `/#vendor-{today,schedule,customers,business}`, or `/` with remembered `bs_start_pref=vendor`.
   - `.topbar` renders a 1-tap **Vendor Hub** button (`#rxTopbarVendorBtn`) whenever `memberships.length > 0`.
   - `public/manifest.json` exposes two installable PWA shortcuts: **Vendor Operations** (`/vendor`) and **Quick Check-In** (`/vendor?checkin=1`).
3. **Single- vs Multi-Business Selection:**
   - Single-business operators automatically load their managed business without a single-option `<select>` cluttering the header.
   - Multi-business operators (and platform admins inspecting vendors) get an accessible `>= 48px` `#ownerTruckSelect` switcher; `localStorage['truckly_owner_truck_id']` is remembered for convenience and revalidated server-side on every request.
4. **Honest Non-Vendor / Signed-Out Access Gate (`#vopsAccessGateCard`):**
   - Visitors without vendor authorization reaching `/vendor` see a truthful sign-in / claim gate (`Sign in to manage your listing` or `Claim or add your food business`) rather than confusing editable sample form controls, while preserving offline VM preview compatibility in `public/app.js`.

---

## 2. Four-Tab Information Architecture (`#ownerScreen`)

`#ownerScreen` hides the customer-only 6-tab `.bottom-nav` while active (`body.vops-screen-active .bottom-nav`) and organizes all vendor tools into an accessible ARIA `tablist` (`48–52px` touch targets, `ArrowLeft` / `ArrowRight` / `Home` / `End` roving keyboard support, zero label truncation across `360px`–`1280px`):

| Tab | Purpose | Primary Controls & Cards |
|---|---|---|
| **1. Today** *(default)* | Above-the-fold daily shift companion | Authoritative **Service Status Hero Card** (`#vopsHeroCard`), `56px` primary **`📍 I'm here — Check in`** CTA (or active shift controls), **Today's Hours** summary + quick edit (`#vendorHoursModal`), **Operational Shortcuts** (`Pickup queue` & `Event inquiries` with live server counts), and **Customer Listing Preview** (`cardHTML(t)` + `openDetail(ownerTruckId)`). |
| **2. Schedule** | Date overrides, regular hours, saved spots & catering blocks | **Date-Specific Hours & Stops** composer (`#ownerScheduleForm` with 1-tap Saved Spot autofill + walk-up vs catering block decoupling), **Saved Spots Manager** (`#vopsSavedSpotsCard`), **Regular Weekly Hours** (`Mon`–`Sun`, `#vopsWeeklyHoursCard`), and **Private Event Catering Availability** (`#vopsCateringCard`). |
| **3. Customers** | Walk-up pickup queue, catering inbox & promo tools | **Pickup Pager Kitchen Queue** (`#kitchenPanel` with real tickets prioritized above secondary `<details>` demo disclosure and truthful Web Push vs live-poll status), **Event Inquiries Inbox** (`#ownerRequests` + status filters + summary stats), and **Vendor Marketing Kit** (`#ownerMarketingCard` + 1-tap `Share my spot`). |
| **4. Business** | Occasional listing administration, team & support | **Vendor Help & Feedback** (`#ownerSupportCard` scoped automatically to the active `vendor_id`), **Business Profile** summary + Edit modal trigger (`#ownerProfileModal`), **Menu Photos** local-preview honesty disclosure, Owner-only **Team & Staff Invitations** (`#ownerTeamCard`), and Moderator-only **Community Moderation** (`#ownerModerationCard`). |

---

## 3. All 8 Daily Operational States on `Today`

Rendered deterministically from the server's `GET /api/vendor/operations` snapshot (`live_service.status_key` + `customer_projection`):

1. **Not currently serving (`not_serving`):** Neutral status pill (`○ Not serving`), clear message (*"Not currently visible as serving"*), and prominent `56px` **`📍 I'm here — Check in`** button above the fold on `360×800`.
2. **Scheduled / Opening later today (`opening_later` / `scheduled_today`):** Amber status pill (`◐ Opening at <time>`), published address & hours visible, plus 1-tap **`Start serving now`**, **`Change spot`**, and **`Edit hours`**.
3. **Live & serving now (`live_serving`):** Forest-green status pill (`● Live & serving`), confirmed public location (`✓ Map pin` vs `Text address`), optional spot note, remaining time until closing/auto-expiry, and 1-tap controls: **`Change spot`**, **`Change hours`**, **`Share my spot`**, **`Pause service`**, **`Sold out`**, and **`End today's service`**.
4. **Temporarily paused (`paused`):** Amber status pill (`⏸ Temporarily paused`), retains current spot and today's hours so **`▶ Resume serving`** restores live open status in 1 tap.
5. **Sold out for today (`sold_out`):** Rust-tinted status pill (`○ Sold out today`), projects **`○ SOLD OUT`** directly to customer cards, map badges, and detail modals, with 1-tap **`Resume serving`** or **`End today's service`**.
6. **Ended for today (`ended`):** Calm neutral summary (*"Wrapped up for today"*), expires live map pin immediately while keeping saved spots, regular weekly hours, and future scheduled stops intact, and offers **`📍 I'm here — Check in`** if starting a second/evening shift.
7. **Live check-in expired (`expired`):** Explicit notice when a prior shift window elapsed automatically, showing last confirmed timestamp and 1-tap re-check-in.
8. **Offline / failed publish (`#vopsCheckinError`, `#vopsActionError`):** `role="alert"` error banner stating explicitly that **the public listing has not been updated**, keeping `#vendorCheckinModal` open with every entered character, note, hours selection, and saved-spot nickname intact for 1-tap retry.

---

## 4. Signature Simplified Check-In Sheet (`#vendorCheckinModal`)

Opened via **`📍 I'm here — Check in`**, **`Change spot`**, or `/vendor?checkin=1` through `openAppModal('vendorCheckinModal')` (`inert` background lock, `Tab` focus trap, `Escape` close, focus restoration):

1. **Location Selection Without Technical Friction:**
   - **`⌖ Use my current location`:** Requests browser geolocation *only* on explicit tap (never on page load); reverse-matches nearest Sonoma County hub and coordinates cleanly without third-party geocoding trackers.
   - **1-Tap Quick Chips:** **Today's scheduled stop** (when scheduled), **Saved spots** (`"Friday Courthouse Lunch"`, etc.), and **Recent spot**.
   - **Sonoma Spot & Saved-Location Search:** Instant local filter across Sonoma towns/plazas and the vendor's saved spots.
   - **Interactive Pin Adjustment (Progressive Enhancement):** When coordinates are active and Leaflet (`window.L`) is available, renders a compact draggable pin preview (`#vopsCheckinMiniMap`); degrades cleanly to text confirmation if map tiles are unavailable.
   - **Manual Text Fallback (`owner_text_only`):** Works reliably when GPS permission is denied, unavailable, timed out, or cellular signal is weak — never fabricates unverified map coordinates and tucks raw latitude/longitude inside an optional `<details>` (*"Advanced: exact coordinates"*).
2. **Arrival / Operational Spot Note (`<= 160` chars):**
   - Free-text input + 1-tap chips (`Fresh batch ready`, `Open late tonight`, `Near main entrance`) projected directly to customer detail views.
3. **Integrated Today's Hours & Shift-Aligned Expiration:**
   - Toggle between **`Serving now`** and **`Opening later today`**.
   - Prepopulates hours with explicit provenance label (`From today's schedule`, `From regular <Weekday> hours`, `From saved spot`, or `Suggested shift window` — never disguising suggestions as already-published hours).
   - Automatically aligns live-location expiration with today's closing time in `America/Los_Angeles` (clamped within `5m..24h`, supporting overnight shifts past midnight).
4. **Remember This Spot:**
   - Optional toggle + nickname (`"Friday Courthouse Lunch"`) persisted atomically into `vendor_saved_locations`.
5. **Post-Publish Confirmation & 1-Tap Customer Share:**
   - Confirmation banner (`#vopsPublishConfirmBanner`) appears **only after** `POST /api/vendor/checkin` returns HTTP `200`, offering immediate **`Share my spot`** (`/?spot=<vendor_id>`, which bypasses client/HTTP catalog cache via `?fresh=1` so customers immediately see the live spot).
