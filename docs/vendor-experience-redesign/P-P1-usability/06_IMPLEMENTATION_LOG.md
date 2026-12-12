# 06 — P-P1 Implementation Log

All changes were implemented surgically on branch `working/biteshark-vps` atop reference commit `07adb4ff3e70072272ab04edc7ad4fd05b4187de` with zero database schema migrations (`001`–`031` unchanged), zero new npm dependencies, and `REGISTERED_DOMAIN_ROUTE_COUNT === 30` preserved.

---

## 1. Backend Service Layer — [lib/vendor-operations.js](../../../lib/vendor-operations.js)

1. **`snapOpensAtForImmediateService(opensAt, closesAt, pacificMinutes)` (`P1-UX-001`):**
   - Exported deterministic helper that snaps today's effective `opens_at` to the current Pacific `HH:MM` whenever a vendor explicitly publishes `mode: 'serving_now'` (or invokes `transitionVendorServiceStatus` with `action: 'start_service'` or `'resume'`) ahead of a prepopulated/preset `opens_at` time.
   - Explicitly preserves overnight spillover windows (`oMins > cMins && pacificMinutes < cMins`) so late-night food trucks operating past midnight are unaffected, and preserves `usual_opens_at` on `vendor_saved_locations` so saved defaults remain intact.
2. **1-Tap `start_service` Action & Scheduled Coordinate Inheritance (`P1-UX-005`):**
   - Extended `transitionVendorServiceStatus` (`POST /api/vendor/service-status`) to accept `'start_service'` alongside `'pause'`, `'resume'`, `'sold_out'`, `'end_service'`, `'update_hours'`, and `'update_note'`.
   - When transitioning from `scheduled_opening_later` / `opening_soon` without an active `truck_settings` check-in (`!stillValidExpiry && schedLocValid`), `transitionVendorServiceStatus` promotes `todaySchedRow.location` into `truck_settings`, automatically inherits matching coordinates (`lat`, `lng`, `location_accuracy`) from the vendor's `vendor_saved_locations` under Forced RLS (`app.vendor_id`), updates `location`/`lat`/`lng`/`location_accuracy` on `ON CONFLICT (truck_id) DO UPDATE`, and aligns `expires_at` to today's closing time.

---

## 2. Frontend Markup — [public/index.html](../../../public/index.html)

1. **Plain Vendor Language (`P1-UX-009`):**
   - Replaced *"Rendered directly from BiteShark's live customer directory projection."* on `#vopsListingPreviewCard` with *"This is the exact card customers see on the BiteShark map and list."*
   - Replaced *"Direct coordinate & location form (quick manual override)"* on `#vopsLegacyLocationDisclosure` with *"Manual address & coordinates form"*.
2. **Zero-Scroll Progressive Check-In Modal (`#vendorCheckinModal` / `#vopsCheckinForm`, `P1-UX-003`):**
   - Preserved **every existing element ID** while reordering `#vopsQuickSpotPickers` and `#vopsUseGpsBtn` above `#vopsCheckinLocation` and compact `Today's hours`.
   - Placed `#vopsRememberSection` directly below `Today's hours` (auto-hidden when an existing Saved Spot chip is active).
   - Grouped optional Arrival Note (`#vopsCheckinNote` + quick chips), Spot Search (`#vopsCheckinPlaceSearch` + `#vopsSpotSearchResults`), Custom Expiry (`#vopsCheckinExpiryMode`), and `<details id="vopsAdvancedCoordsDetails">` (`#vopsCheckinLat`, `#vopsCheckinLng`) inside `<details class="vops-optional-disclosure" id="vopsCheckinOptionalDetails">`.
   - Anchored `#vopsCheckinError` and `#vopsPublishCheckinBtn` (`Go live on BiteShark`) inside `.vops-modal-sticky-footer`.
3. **Mobile Pickup Ticket Ergonomics (`P1-UX-011`):**
   - Added `.vops-pager-form-row`, `.vops-pager-vendor-field`, and `.vops-pager-ticket-field` classes to `#pagerCreateForm` so mobile viewports give `Pickup number *` (`#pagerTicket`) 100% width while preserving `#pagerVendor` in DOM.

---

## 3. Frontend Controller — [public/vendor-ops.js](../../../public/vendor-ops.js)

1. **Bounded Network Client & 3-Case Ambiguous-Write Reconciliation (`P1-UX-002`):**
   - Upgraded `vopsFetchJson` to delegate through `window.bitesharkDiagnostics.fetchJsonBounded` (`featureKey: 'vendor_publishing'`, `10s` read / `12s` write timeouts).
   - Added `reconcileUncertainMutation(vendorId, matcherFn)` and `verifyUncertainStatus()`:
     - **Case A (Committed before response drop):** Automatically probes `GET /api/vendor/operations`, detects the committed check-in/status change, closes the modal, and confirms live status without duplicate submission.
     - **Case B (Verified uncommitted):** Confirms against `GET /api/vendor/operations` that the public listing did not change and preserves all form inputs for 1-tap retry.
     - **Case C (Total blackout — both POST and GET unreachable):** Displays truthful uncertain-outcome guidance (never falsely claiming failure) with a 1-tap `↻ Verify live status` button (`#vopsVerifyUncertainCheckinBtn` / `#vopsVerifyUncertainStatusBtn`) and auto-verifies on browser `online` recovery.
2. **Active Service Hierarchy, Non-Duplication, 1-Tap `Start serving now` & 1-Tap `Undo` (`P1-UX-004`, `P1-UX-005`):**
   - Added inline `Edit` hours button + `#vopsLiveRemainingText` live countdown span inside `#vopsActiveDetails`, and hid duplicate `#vopsTodayHoursCard` while `statusKey === 'live_serving'` with active hours (after updating `#vopsTodayHoursValue` for DOM parity).
   - Grouped `#vopsLiveControlsArea` into `.vops-controls-group.is-routine` (`📍 Change location`, `🕒 Change hours`, `📤 Share location`) and `.vops-controls-group.is-consequential` (`SERVICE STATUS`: `⏸ Pause service`, `🚫 Sold out`, `⏹ End today's service`).
   - Added primary 1-tap `▶ Start serving now` (`#vopsStartServingNowBtn`) when `opening_soon` / `scheduled_opening_later` already has a location.
   - Added immediate 1-tap `↩ Undo — Resume serving` (`#vopsUndoStatusBtn`) in `#vopsSyncBanner` after `pause` or `sold_out`.
3. **Check-In Intelligence & Map Governance (`P1-UX-003`, `P1-UX-009`, `P1-UX-011`):**
   - Added `findMatchingSpotCoords(locationText, snap)` so selecting or auto-loading `Today's scheduled stop` inherits saved or Sonoma plaza coordinates.
   - Added `syncRememberSectionVisibility()` to hide `#vopsRememberSection` when an existing Saved Spot is selected.
   - Added early-opening notice in `updateExpirationPreview()` when `mode === 'serving_now'` and `Opens at` is ahead of `currentPacificMinutesNow()`.
   - Simplified `#vopsCoordConfirmBar` copy (removing raw 4-decimal lat/lng from default view) and wired `window.getValidatedBrowserMapConfig()` (`referrerPolicy: 'origin'`) into `syncCheckinMiniMap`.
4. **Live Expiry Ticker, Visibility Refresh, Tab Hash Sync & Secondary Guards (`P1-UX-007`, `P1-UX-008`, `P1-UX-011`):**
   - Added `tickLiveCountdownAndExpiry()` (`30s` interval + focus/visibility hook) and `maybeSilentVisibilityRefresh()` (`>= 15s` throttle, skipped when any modal is open).
   - Added `#vendor-<tab>` URL hash sync + scroll-to-top on tab switch in `switchTab`.
   - Ordered `#vopsBusinessGrid` cards `Listing Profile` → `Team` → `Photos` → `Support` → `Moderation` in `relocateInjectedRoleCards()`.
   - Added 2-tap inline `Confirm remove?` (`4.5s` auto-reset) on Saved Spot `Remove` buttons.

---

## 4. Stylesheet — [public/vendor-ops.css](../../../public/vendor-ops.css)

- Converted all typography and `.owner-logo` sizing to `rem` units and added `flex-wrap: wrap` to `.vops-tabs` (`P1-UX-010`).
- Reclaimed the `50px` mobile customer area-filter topbar row (`#locationPillBtn`) while `body.vops-screen-active` (`--header: 62px`) and added `@media (max-height: 460px) and (orientation: landscape)` rules (`P1-UX-006`).
- Added sticky `.vops-tabs` (`@media (min-height: 480px)`) (`P1-UX-008`), sticky `.vops-modal-sticky-footer` + `.vops-optional-disclosure` (`P1-UX-003`), separated `.vops-controls-group.is-consequential` (`P1-UX-004`), lowered `body.vops-screen-active #toast` (`P1-UX-010`), and stacked `.vops-pager-form-row` to full width on mobile (`P1-UX-011`).
