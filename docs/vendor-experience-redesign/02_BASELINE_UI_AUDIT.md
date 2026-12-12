# 02 — Live Browser Baseline UI & Operational Audit

- **Captured Against:** Real disposable PostgreSQL 19 + standalone `server/index.js` + Headless Chrome (`Chrome/158.0.8127.108`) on baseline commit `6d1e7e21b073aac79f9f8ae4a3f4cfa0715a500e`.
- **Baseline Screenshots:** `docs/vendor-experience-redesign/screenshots/before/01..11`

---

## 1. Executive Baseline Findings (Verified in Live Browser)

1. **Zero Daily Operational Controls Above the Fold — Across Every Viewport (`360×800` through `1280×900`):**
   - Dynamic card prepending by `public/role-experience.js` (`#ownerSupportCard`, `"Need help during service?"`, `442px` tall) and `public/smart.js` (`#ownerMarketingCard`, `"Vendor marketing kit"`, `241px` tall) pushes all daily operational cards far off-screen.
   - On `360×800` mobile (`03-vendor-dashboard-before-checkin-360x800.png`), `#ownerScreen` spans **4,521 CSS pixels** (`5.65×` viewport heights):
     - `"Where are you parked?"` card begins at **`Y = 1,689px`**; `#ownerUpdateLocationBtn` (`Update live location`) sits at **`Y = 2,265px–2,313px`** (`2.83×` screens below the fold).
     - `"Hours & availability"` card begins at **`Y = 2,349px`–`2,780px`** (`3.3×` screens below the fold).
   - Even on a **`1280×900` desktop monitor** (`07-vendor-dashboard-before-checkin-desktop-1280x900.png`), the entire initial viewport is occupied by the 3 catering-inquiry counters (`0 total requests · 0 pending review · 0 accepted events`) and the giant `"Need help during service?"` support card.
2. **Returning Vendor Entry Friction & Missing `/vendor` Route:**
   - `GET /vendor` returns **`404`** (`slashVendorHttpStatus: 404`).
   - A signed-in vendor owner arriving at `/` lands on `#discoverScreen` (`02-returning-vendor-landing-discover-390x844.png`) with **no visible Vendor Hub button** in `.topbar` (`hasTopbarVendorButton: false`).
   - Navigating in-page from `/` to `/#owner` fails to switch screens because `role-experience.js` registers no `hashchange` handler for `#owner`.
   - Conversely, clicking `.topbar .brand` as an **anonymous guest** opens `#ownerScreen` in sample preview mode (`01-guest-brand-click-sample-preview-390x844.png`) with editable-looking inputs pre-populated for `Mitote Food Park` (`100 Sebastopol Rd, Santa Rosa`) and `3` sample event requests.
3. **Misleading Primary Status Pill (`● Accepting bookings` vs Walk-Up Service Status):**
   - Before checking in (`truck_settings` unconfigured, truck not serving walk-up customers), `#ownerStatusPill` displays a bright green **`● Accepting bookings`** badge — which reflects `owner_profiles.accepting_bookings` (private event inquiries), not whether the truck is currently open or visible to walk-up customers.
   - Single-business vendors still see a redundant full-width `<select id="ownerTruckSelect">` (`Tacos Iñiguez (owner)`) with only one option (`height: 44px`, below the `48–56px` operational target).
4. **Coupled Walk-Up & Event Booking Control + Precedence Contradiction:**
   - `#ownerIsOpen` (`22×22px` raw checkbox) is labeled `"Open & bookable — Mark unavailable to block event requests on this date"`, coupling daily walk-up closure with private-event catering blocks (`api/bookings/create.js:261`, `api/trucks/availability.js:105`).
   - In `lib/discovery.js#evaluateSchedulePrecedence`, today's `owner_schedule` (`status = 'scheduled'`) short-circuits at Step 3 before `truck_settings` at Step 4, so clicking `"Pause / close live status"` (`truck_settings.is_open = false`) fails to close the vendor publicly if a schedule row was published earlier for today.
5. **Technical & Ergonomic Friction in Check-In & Location Controls:**
   - Raw `Latitude` (`#ownerLat`) and `Longitude` (`#ownerLng`) numeric fields are exposed directly in the primary form.
   - Live expiration (`#ownerLocationTtl`) offers only 4 fixed durations (`2h`, `4h`, `8h`, `12h`) disconnected from today's closing time, even though `api/owner/location.js` already supports arbitrary ISO `expires_at` timestamps up to `24h`.
   - Zero saved or recent vendor locations exist — vendors must re-type or re-GPS their regular brewery, market, or downtown spots every shift.
6. **Responsive, Visual & Accessibility Defects Observed:**
   - **Horizontal overflow (`horizontalOverflow: true`)** verified on `360×800` mobile viewport.
   - **Missing glyph tofu (`□ Help & feedback`)** in `.owner-support-btn` on Windows Chrome due to unsupported emoji glyph fallback.
   - **Customer `.bottom-nav` (`72px` tall, 6 customer tabs)** remains fixed across the bottom of `#ownerScreen`, consuming ~`9%` of vertical mobile screen height with customer-only navigation (`Discover`, `Saved`, `Book`, `Guides`, `Bookings`, `Surprise`).
   - **Admin Read-Only Preview Desynchronization (`11-admin-readonly-preview-desktop-1280x900.png`):** When `Admin: Mod` loads `/?viewpoint=vendor&vendor_id=iniguez#owner`, `#bitesharkViewpointBanner` correctly states `Inspecting vendor iniguez`, **but** `#ownerTitle`, `#ownerTruckSelect`, stats (`3 total requests`), and `#ownerSupportCard` fall back to sample preview data for **`Mitote Food Park`**, and `.topbar` is covered by the sticky viewpoint banner!

---

## 2. Quantitative Viewport Baseline Summary

| Viewport | Active Screen | Horizontal Overflow | Above-the-Fold Operational Controls (`Check-In / Location / Hours`) | Location CTA Y-Offset | Schedule CTA Y-Offset | Customer Bottom Nav Obstructing Bottom `72–82px` |
|---|---|---|---|---|---|---|
| **`360 × 800`** (Small Mobile) | `#ownerScreen` | **Yes (`true`)** | **0** (only header, single-option select, `● Accepting bookings`, 3 `0`-stat tiles, top of Support card) | `2,265px` | `2,699px` | Yes (`72px`) |
| **`390 × 844`** (Standard Mobile) | `#ownerScreen` | No | **0** | `2,243px` | `2,677px` | Yes (`72px`) |
| **`430 × 932`** (Large Mobile) | `#ownerScreen` | No | **0** | `2,199px` | `2,633px` | Yes (`72px`) |
| **`768 × 1024`** (Tablet) | `#ownerScreen` | No | **0** (Support, Marketing, Pager occupy top 2 rows) | `1,304px` | `1,316px` | Yes (`82px`) |
| **`1280 × 900`** (Desktop) | `#ownerScreen` | No | **0** (Stats + full-width Support card fill viewport) | `1,176px` | `1,188px` | Yes (`82px`) |

---

## 3. Baseline Screenshot Inventory (`screenshots/before/`)

1. `01-guest-brand-click-sample-preview-390x844.png` — Anonymous guest clicking `.topbar .brand` lands in `Mitote Food Park` sample preview mode.
2. `02-returning-vendor-landing-discover-390x844.png` — Authenticated vendor owner arriving at `/` lands on `#discoverScreen` with no 1-tap Vendor Hub control (`GET /vendor` = `404`).
3. `03-vendor-dashboard-before-checkin-360x800.png` — Owner dashboard before check-in at `360×800` (horizontal overflow, broken `□` icon, `0` operational controls above fold).
4. `04-vendor-dashboard-before-checkin-390x844.png` — Owner dashboard before check-in at `390×844`.
5. `05-vendor-dashboard-before-checkin-430x932.png` — Owner dashboard before check-in at `430×932`.
6. `06-vendor-dashboard-before-checkin-tablet-768x1024.png` — Owner dashboard before check-in at `768×1024` tablet viewport.
7. `07-vendor-dashboard-before-checkin-desktop-1280x900.png` — Owner dashboard before check-in at `1280×900` desktop viewport.
8. `08-vendor-dashboard-active-service-390x844.png` — Owner dashboard after publishing live location at `390×844` (top of page still looks identical to inactive state — live location confirmation is invisible without scrolling past `2,000px`!).
9. `09-vendor-dashboard-below-fold-tools-390x844.png` — Mid-scroll (`scrollTop = 780`) showing Support, Marketing Kit, and Pickup Pager above Location & Hours.
10. `10-vendor-staff-experience-390x844.png` — Vendor Staff view at `390×844` (`#ownerTeamCard` hidden, `#ownerEditProfileBtn` disabled at `Y = 3,100+px`).
11. `11-admin-readonly-preview-desktop-1280x900.png` — `Admin: Mod` read-only vendor preview (`?viewpoint=vendor&vendor_id=iniguez#owner`) showing `iniguez` banner desynchronized from `Mitote Food Park` sample fallback state.
