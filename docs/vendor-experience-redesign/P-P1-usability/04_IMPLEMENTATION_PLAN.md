# 04 — P-P1 Targeted Implementation Plan

- **Scope Discipline:** Preserve the 4-tab architecture (`Today`, `Schedule`, `Customers`, `Business`), all `/api/vendor/*` and `/api/owner/*` HTTP envelopes, `REGISTERED_DOMAIN_ROUTE_COUNT === 30`, PostgreSQL schema `001`–`031` (zero new SQL migrations), RBAC/RLS boundaries, and `decisions.json` (`0 / 773` approved, `100%` `null`).

---

## Planned Targeted Refinements (Mapped to `P1-UX-001` .. `P1-UX-011`)

1. **Morning-Operator `Serving now` Truthfulness (`P1-UX-001` — `lib/vendor-operations.js` + `public/vendor-ops.js`):**
   - In `publishVendorCheckin` (`mode === 'serving_now'`) and `transitionVendorServiceStatus` (`action === 'start_service' | 'resume'`), if `opens_at` is a same-day future time later than current Pacific `HH:MM` (i.e. operator opened early), snap effective `opens_at` to current Pacific `HH:MM` (`clock.pacificHHMM`) so `evaluateLiveWindow` and `owner_schedule` immediately reflect that the vendor is **Live & serving now** rather than `Opening later`.
   - In `#vendorCheckinModal`, when `● Serving now` is active and `Opens at` is later than current Pacific time, show a helpful note (*"Opening early — customers will see you as Open starting now"*).
2. **Bounded Fetch & Ambiguous-Write Server Reconciliation (`P1-UX-002` — `public/vendor-ops.js`):**
   - Upgrade `vopsFetchJson` to delegate to `window.bitesharkDiagnostics.fetchJsonBounded` (`featureKey: 'vendor_publishing'`, `timeoutMs: 10000` reads / `12000` writes) with safe fallback if unavailable.
   - When a mutating `POST` (`/api/vendor/checkin` or `/api/vendor/service-status`) returns `uncertainWrite: true` or a post-dispatch network failure while `navigator.onLine !== false`, probe `GET /api/vendor/operations?vendor_id=<id>`:
     - If the fresh server snapshot shows the requested state was committed within the active request window, reconcile UI state cleanly and confirm publication.
     - If the server still cannot be reached, display a truthful **Uncertain Outcome** alert (*"Connection dropped before BiteShark could confirm whether your update went through. Check your signal and tap Verify live status before re-sending."*) with a 1-tap **`Verify live status`** button — reserving *"Your public listing has not been updated"* strictly for pre-send offline state or confirmed HTTP `4xx`/`5xx` rejections.
3. **Streamlined Check-In Sheet with Progressive Disclosure & Sticky Publish Footer (`P1-UX-003` — `public/index.html`, `public/vendor-ops.js`, `public/vendor-ops.css`):**
   - Surface 1-tap location choices (`Today's scheduled stop`, `Saved spots`, `Recent spot`, `⌖ Use my current location`) and `Location name or street address *` immediately above compact `Today's hours` (`Serving now` / `Opening later`, `Opens at` / `Closes at`, shift chips).
   - Inherit verified coordinates automatically when `Today's scheduled stop` matches a Saved Spot or curated Sonoma plaza.
   - Group optional refinements (`Arrival note`, `Spot search`, `Custom expiry`, `Exact coordinates`) into a clean `<details id="vopsCheckinOptionalDetails">` disclosure (*"Optional: arrival note, spot search & map pin options"*, auto-expanded whenever a note, custom expiry, or search is active) so all DOM IDs remain intact while cutting default modal height from `1,573px` to fit comfortably without `721px` of scrolling.
   - Hide *Remember this spot* when an already-saved spot chip is selected (showing *"★ Saved spot selected"* instead).
   - Pin the modal publish bar (`#vopsPublishCheckinBtn` + `#vopsCheckinError`) in a sticky bottom footer inside `#vopsCheckinForm` so **`Go live on BiteShark`** is immediately visible and 1-tap reachable on `320×568` through `1280×900`.
4. **Compact Header, Above-the-Fold `320×568` & `844×390`, De-Duplicated Active Today & Grouped Controls (`P1-UX-004`, `P1-UX-005`, `P1-UX-006`):**
   - Condense `.vops-header` on mobile from `213px` to ~`118px` (combining `← Food map`, role chip, and `? Help` on one compact top row; keeping logo + business name/town + single authoritative `#ownerStatusPill` on row 2; hiding redundant hero status pill duplicate on compact screens while keeping `#vopsLiveStateBadge` accessible).
   - Support `844×390` mobile landscape so `#vopsPrimaryCheckinBtn` is 100% above the fold on **all 7 viewports** (`320×568` and `844×390` included!).
   - When `status_key` is `opening_soon` / `scheduled_opening_later` and `live.location` exists, promote 1-tap **`▶ Start serving now`** (`transitionServiceStatus('start_service')`) as primary CTA.
   - While `live_serving`, hide the duplicate `#vopsTodayHoursCard` (since `Today's hours` + inline `Change hours` are right inside `#vopsTodayServiceCard`), group active controls into **Routine Updates** (`📍 Change location`, `🕒 Change hours`, `📤 Share location`) separated visually and spatially from **Service Status** (`⏸ Pause service`, `🚫 Sold out`, and separated `⏹ End service`), and offer a 1-tap **`↩ Undo — Resume serving`** button in `#vopsSyncBanner` right after `Pause` or `Sold out`.
5. **Stale-Tab & Shift-Expiration Live Reconciliation (`P1-UX-007` — `public/vendor-ops.js`):**
   - Add `visibilitychange` and `focus` listeners (`>= 15s` throttle) plus a `30s` active-screen expiration ticker that updates `remaining_minutes` live and triggers `loadOperations` immediately when `expires_at` passes (never overwriting open modals).
6. **Sticky 4-Tab Bar, Back/Hash Orientation, Plain Vendor Copy, `rem` Typography & Secondary Screen Polish (`P1-UX-008`..`P1-UX-011`):**
   - Make `#vendorOpsTabs` sticky at the top of `#ownerScreen` (`@media (min-height: 480px)`) and sync `#vendor-<tab>` on `popstate`.
   - Replace internal phrasing (`projection`, `Direct coordinate & location form`, raw decimal coords in `#vopsCoordConfirmBar`) with plain vendor language.
   - Convert `public/vendor-ops.css` font sizes from `px` to `rem` and move `body.vops-screen-active #toast` to `bottom: calc(16px + env(safe-area-inset-bottom, 0px))`.
   - Collapse redundant readonly `Selected vendor` width on mobile `Customers` tab, add 2-tap `Confirm remove?` on Saved Spots, order `Listing Profile` & `Team` ahead of `Support` on `Business`, and wire `#vopsCheckinMiniMap` to `getValidatedBrowserMapConfig()` with `referrerPolicy: 'origin'`.
