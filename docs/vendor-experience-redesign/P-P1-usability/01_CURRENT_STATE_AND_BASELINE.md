# 01 — P-P1 Current State & 7-Viewport Live Browser Baseline Audit

- **Repository:** `yamanalmasaleha-png/trukly-` (`working/biteshark-vps`)
- **Evaluated Commit (`HEAD`):** `07adb4ff3e70072272ab04edc7ad4fd05b4187de`
- **Shared Contract:** [`CTR-VENDOR-DAILY-OPERATIONS`](../../engineering/generated/CONTRACTS-CATALOG.md)
- **Live Test Harness:** Disposable PostgreSQL `19.0` (`NOSUPERUSER NOBYPASSRLS`) + standalone `server/index.js` + Headless Chrome `158.0.8127.108` (`deviceScaleFactor: 2` mobile / `1`–`2` desktop).
- **Baseline Screenshots:** `docs/vendor-experience-redesign/P-P1-usability/screenshots/before/` (`18` PNGs indexed in [`08_SCREENSHOT_COMPARISONS.md`](08_SCREENSHOT_COMPARISONS.md)).

---

## 1. Quantitative 7-Viewport Baseline Measurements (`Today` Before Check-In)

| Device Profile | Viewport | Horizontal Overflow | `.vops-header` Height | Hero Top (`Y`) | Primary Check-In CTA (`top` → `bottom`) | Fully Above the Fold? | Clipping Below Fold |
|---|---|---|---:|---:|---|---:|---:|
| **Small mobile** | `320 × 568` | `false` (`320px`) | `213px` | `361px` | `577px → 633px` (`56px`) | **No (`false`)** | **`65px` off-screen** |
| **Standard Android** | `360 × 800` | `false` (`360px`) | `213px` | `361px` | `556px → 612px` (`56px`) | Yes (`true`) | `0px` |
| **Standard iPhone** | `390 × 844` | `false` (`390px`) | `213px` | `361px` | `529px → 585px` (`56px`) | Yes (`true`) | `0px` |
| **Larger mobile** | `430 × 932` | `false` (`430px`) | `165px` | `313px` | `481px → 537px` (`56px`) | Yes (`true`) | `0px` |
| **Mobile landscape** | `844 × 390` | `false` (`844px`) | `124px` | `310px` | `441px → 497px` (`56px`) | **No (`false`)** | **`107px` off-screen** |
| **Tablet** | `768 × 1024` | `false` (`768px`) | `124px` | `310px` | `441px → 497px` (`56px`) | Yes (`true`) | `0px` |
| **Desktop** | `1280 × 900` | `false` (`1280px`) | `124px` | `310px` | `441px → 497px` (`56px`) | Yes (`true`) | `0px` |

---

## 2. Key Empirical Defects Observed in Live Browser & Screenshots

1. **Critical Morning-Operator `Serving now` State Contradiction ([`05b-morning-operator-serving-now-mismatch-390x844.png`](screenshots/before/05b-morning-operator-serving-now-mismatch-390x844.png)):**
   - When an operator checks in ahead of their prepopulated or preset `Opens at` time (e.g., `07:02 AM` or `10:45 AM` with `Opens at: 11:00 AM` and mode explicitly set to **`● Serving now`** → **`Go live on BiteShark`**), the server stores `opens_at = '11:00'` and `lib/discovery.js#evaluateLiveWindow` evaluates `clock.pacificMinutes < 660` as **closed** (`status_key = 'scheduled_opening_later'`, `customer_listing.open = false`), even while the client toast announces **`"You are live on BiteShark!"`**.
2. **Ambiguous Network Drop / Timeout Misrepresentation (`public/vendor-ops.js#vopsFetchJson`):**
   - `vopsFetchJson` calls raw `fetch()` without `window.bitesharkDiagnostics.fetchJsonBounded` (no bounded timeout) and on any network drop unconditionally tells the vendor: *"Your public listing has not been updated"*. If cellular reception drops *after* PostgreSQL commits `POST /api/vendor/checkin`, that message is false and leaves the dashboard desynchronized from the live public listing.
3. **Check-In Sheet Requires `721px` of Internal Scrolling on iPhone `390 × 844` ([`03-checkin-modal-default-390x844.png`](screenshots/before/03-checkin-modal-default-390x844.png), [`07-checkin-saved-spot-selected-390x844.png`](screenshots/before/07-checkin-saved-spot-selected-390x844.png)):**
   - `#vopsCheckinForm` renders `1,573px` tall inside an `820px` modal viewport (`publishBtnBottom = 1,565px`). Even after tapping a 1-tap Saved Spot (`★ Friday Courthouse Lunch`), the vendor cannot see **Today's hours** (`hoursTop = 842px`) or **`Go live on BiteShark`** without scrolling `721px`, and *Remember this spot* still renders for an already-saved spot.
4. **Zero Active Service Controls Visible Above the Fold on `390 × 844` + Flat 6-Button Grid ([`06-active-service-390x844.png`](screenshots/before/06-active-service-390x844.png), [`06c-active-service-desktop-1280x900.png`](screenshots/before/06c-active-service-desktop-1280x900.png)):**
   - While serving, header redundancy (`213px` header + repeated status badges + post-publish banner + 4-row detail card) pushes all 6 active controls to `Y = 980px–1,161px` (completely below `844px`), and places `⏸ Pause service` (`left: 200px`) `10px` away from routine `📤 Share my spot` (`right: 190px`) with no grouping or undo banner.
   - Below `#vopsTodayServiceCard`, `#vopsTodayHoursCard` repeats the exact same `Today's hours` already shown inside `#vopsActiveDetails`.
5. **No `Opening later` → `Start serving now` 1-Tap Transition:**
   - When `status_key` is `opening_soon` or `scheduled_opening_later` with a location already published, the primary CTA still re-opens `#vendorCheckinModal` instead of invoking `POST /api/vendor/service-status` (`action: 'start_service'`) in 1 tap.
6. **Stale Open Tab Across Shift Expiration & Backgrounding:**
   - `public/vendor-ops.js` has `online`/`offline` listeners only — zero `visibilitychange`/`focus` refresh and zero live shift-expiration timer, leaving backgrounded or counter-mounted tabs displaying stale `Live & serving` status past `expires_at`.
7. **Header Vertical Bloat on `320 × 568` & `844 × 390` + Floating `#toast` Overlap:**
   - Stacked `← Browse food map`, `[Owner] [? Help & feedback]`, `VENDOR OWNER` kicker, business row, and wrapped `#ownerStatusPill` consume `213px` before tabs (`291px`) and hero (`361px`), clipping `#vopsPrimaryCheckinBtn` on `320 × 568` (`+65px`) and `844 × 390` (`+107px`).
   - `#toast` floats at `bottom: 86px` (sized for the hidden customer `.bottom-nav`), obscuring active card content ([`06-active-service-390x844.png`](screenshots/before/06-active-service-390x844.png), [`09-paused-service-390x844.png`](screenshots/before/09-paused-service-390x844.png)).
8. **Hardcoded `px` Typography Ignores Enlarged System Font Size ([`02-enlarged-text-200pct-360x800.png`](screenshots/before/02-enlarged-text-200pct-360x800.png)):**
   - Setting root `html { font-size: 200% }` leaves `public/vendor-ops.css` text unchanged because font sizes are specified in `px` rather than `rem`.
9. **Non-Sticky Tab Bar Inside `#ownerScreen` Scroll Container + Secondary Screen Friction:**
   - `#ownerScreen.page-screen` scrolls internally (`overflow-y: auto`), scrolling `#vendorOpsTabs` out of reach on `Schedule`, `Customers`, and `Business`.
   - Internal jargon appears on `Today` (*"Rendered directly from BiteShark’s live customer directory projection"*, *"Direct coordinate & location form (quick manual override)"*) and in `#vendorCheckinModal` (`38.4404, -122.7141` raw decimals in the default pill).
   - On `Customers`, readonly `Selected vendor` consumes 50% of the mobile row next to `Pickup number *`; on `Schedule`,Saved Spot `Remove` deletes immediately on 1 tap without confirmation; on `Business`, `#ownerSupportCard` sits above `Listing Profile`.

---

## 3. Persona Walkthrough Summary Against Baseline (`07adb4ff3e70`)

| Persona | Shortest Baseline Path | Friction Observed |
|---|---|---|
| **Busy morning operator** | Open `/vendor` → Tap `Check in` → Tap Saved Spot → Scroll `721px` → Tap `Go live` | If arriving 15m before prepopulated `11:00 AM` start time, `Serving now` silently results in `Opening later` (closed to customers); requires `721px` modal scroll. |
| **Rotating food truck** | Open `/vendor` → Tap `Change spot` (scroll to `Y=980px` first!) → Tap Saved Spot → Scroll `721px` → `Go live` | Must scroll `Today` to find `Change spot`, then scroll `721px` inside modal past redundant *Remember this spot* toggle. |
| **Busy kitchen employee** | Open `/vendor` → Scroll to `Y=1040px` for `Pause` / `Sold out`, or tap `Pickup queue` → type in half-width `Pickup number` | Active shift controls are below the fold on `390×844`; `Pause` sits `10px` from `Share my spot` with no 1-tap banner undo; `Selected vendor` crowds `Pickup number`. |
| **Business owner** | Switch tabs (`Schedule`, `Customers`, `Business`) or `#ownerTruckSelect` | Scrolling down `Schedule` or `Customers` hides the 4-tab bar; `Business` tab leads with Support instead of Listing Profile & Team; 1-tap `Remove` on Saved Spots risks accidental deletion. |
| **Technically inexperienced vendor** | Open `/vendor` → Check in without GPS | Sees internal phrases (*"live customer directory projection"*, *"Direct coordinate & location form"*, raw `(38.4404, -122.7141)` coordinates). |
| **Vendor with poor connectivity** | Submit check-in during flaky LTE | Unbounded raw `fetch` can hang; dropped response after server commit falsely claims *"Your public listing has not been updated"*. |
| **Returning vendor** | Open `/vendor` or PWA shortcut after several days or after leaving tab open overnight | Returning entry works well, **but** an already-open/backgrounded tab never refreshes on `visibilitychange` or shift expiration. |
