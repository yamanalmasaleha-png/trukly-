# 10 — P-P1 Remaining Friction, Known Limitations & P-P2 / P-P3 Roadmap

All 11 observed P-P1 usability issues (`P1-UX-001` through `P1-UX-011`) were repaired and verified within the existing 4-tab architecture and `/api/vendor/*` contracts. In accordance with Sections 3, 14, 21, and 26, items requiring physical hardware, human style-guide sign-off, backend concurrency architecture, or intelligent check-in expansion are documented transparently below.

---

## 1. Outstanding Non-Code Verification & Team Approvals

1. **Physical iOS & Android Field Testing (`Implemented — Pending Physical Device Execution`):**
   - Outdoor GPS lock latency inside metal food-truck hulls, direct Sonoma sunlight readability, native iOS/Android `<input type="time">` wheel ergonomics, and installed PWA standalone safe-area behavior must be executed on real devices using [`09_PHYSICAL_DEVICE_TEST_GUIDE.md`](09_PHYSICAL_DEVICE_TEST_GUIDE.md).
2. **Provisional Style-Guide Decisions (`Deferred to Human Approval`):**
   - `docs/engineering/style-guide/decisions.json` remains `0 / 773` approved (`100%` `null`). Provisional P-P1 tokens and layout rules (`DEC-VNDOPS-P1-01`..`05` in [`05_DESIGN_DECISIONS.md`](05_DESIGN_DECISIONS.md)) await Matt and Yaman's explicit style-guide answers.
3. **Remote Staging Installation of P-P1 (`Not Deployed — Per Section 24 Boundary`):**
   - Per Section 24 (*"Do not deploy to remote staging unless explicitly authorized"*), P-P1 is committed locally on `working/biteshark-vps` and verified against local PostgreSQL 19 + Headless Chrome 158, ready for staging installation upon your go-ahead.

---

## 2. Recommended P-P2 Investigation Targets (Concurrency, Idempotency & Multi-Tab Sync)

During the P-P1 reliability audit (Sections 14–15), we implemented client-side bounded fetches and 3-case server-state reconciliation (`reconcileUncertainMutation` + `verifyUncertainStatus`). Deeper backend concurrency and multi-device behaviors recommended for **P-P2** include:

1. **Server-Side Write Idempotency Keys (`Idempotency-Key` / `client_mutation_id`) on `/api/vendor/checkin` & `/api/vendor/service-status`:**
   - Currently, `truck_settings` and `owner_schedule` upserts are naturally state-convergent, but `vendor_saved_locations.use_count = use_count + 1` and `audit_logs` append a new row if a vendor manually retries after an unconfirmed timeout. Supporting an optional short-TTL idempotency key in P-P2 would allow exact replay deduplication.
2. **Optimistic Revision / Last-Writer Conflict Detection Between Co-Working Owner & Staff Devices:**
   - If a Vendor Owner in an office edits Today's Hours at the exact same minute a Kitchen Staff member at the truck taps `Pause service` or `Sold out`, `FOR UPDATE` row locking serializes the transactions safely at the database level, and returning tabs refresh on `visibilitychange`, **but** open tabs on two separate devices do not yet receive push/SSE or `expected_observed_at` conflict warnings before overwriting each other's hours.
3. **Cross-Tab `BroadcastChannel` Sync for Vendor Operations:**
   - Feature controls already broadcast across browser tabs (`biteshark_feature_controls_v1`); adding a lightweight `BroadcastChannel('biteshark_vendor_ops_v1')` when a vendor has two BiteShark tabs open on the same desktop/tablet would keep both tabs instantaneously synchronized without waiting `15s` for `visibilitychange`.

---

## 3. Recommended P-P3 Intelligent Check-In Enhancements

P-P1 eliminated the `721px` check-in modal scroll (`0px` scroll required), added Saved Spot coordinate inheritance for scheduled stops, and fixed early `Serving now` opening-time snapping (`P1-UX-001`) while preserving explicit vendor confirmationinside `#vendorCheckinModal`. High-leverage opportunities for **P-P3 (Intelligent Express Check-In)** include:

1. **1-Card Inline "Express Confirm" Banner on `Today` (Zero-Modal Familiar Check-In):**
   - When a vendor opens `/vendor` within ~30 minutes of their regular weekly schedule, today's scheduled stop, or at a recurring weekday/saved-spot pattern (e.g., *Fridays 11:00 AM–8:00 PM at Friday Courthouse Lunch*), `Today` can present an inline **1-tap explicit confirmation card** right inside `#vopsTodayServiceCard`:
     - *"Same Friday spot today? Courthouse Square (11:00 AM – 8:00 PM)"* → **`[ ✓ Yes — Go live now ]`** (`1` tap total, `~2 seconds`, zero modal!) alongside **`[ Different spot / hours ]`** (opens `#vendorCheckinModal`).
   - Crucially preserves the rule that BiteShark **never** auto-publishes without an explicit vendor tap.
2. **Proximity-Ranked Saved Spots (Opt-In After Explicit GPS Tap):**
   - When a rotating food truck with 15+ Saved Spots taps `⌖ Use my current location`, automatically sort or auto-match the Saved Spot within `<= 150 meters` of their live GPS reading so both their friendly Spot Nickname, usual hours, and exact parked pin populate in one tap.
3. **Reverse-Geocoded Street Suggestion / Pin-Drop Address Helper (Privacy-Safe):**
   - Currently `nearestSonomaPlaceLabel` suggests a town/corridor offline from `SONOMA_KNOWN_SPOTS` (`<= 0.35 mi` exact plaza or `Near <Town>`). An opt-in, privacy-reviewed Sonoma County street-intersection lookup on pin drag would reduce manual typing at brand-new pop-up addresses from `~20 chars` to `0 chars`.

---

## 4. Deferred Feature Opportunities Preserved From Phase 1 Roadmap

- **Bilingual Spanish (`es-US`) Toggle:** CSS flex-wrapping and `rem` sizing in `public/vendor-ops.css` are now prepared for Spanish string lengths; next step is a dedicated dictionary + language switcher for kitchen and truck teams.
- **Public Menu & Truck Photo Uploads:** Remains truthfully disclosed as device-only preview on `Business` until object storage + image-rights moderation pipeline lands.
- **Background Customer Push Notifications & Commercial Vendor Analytics:** Remain deferred rather than simulated.
