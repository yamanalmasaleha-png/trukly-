# 12 — Deferred Capabilities & Future Integration Roadmap

Per Sections 7, 14, 15, 16, and 17, BiteShark does **not** render dead buttons, fabricated analytics, or incomplete translations. The following capabilities were deliberately deferred so the shipped Vendor Operations experience remains 100% truthful, verified, and maintainable.

---

## 1. Follower Push Broadcasts & Moderated Promotional Feed (`F-17` — Deferred)

- **What Shipped Today:** Vendors can attach a real-time `<= 160`-character **Operational Spot Note** (`truck_settings.location_note`, e.g., `"Fresh batch ready"`, `"Open late tonight"`, `"Parked on 4th St side"`) during check-in or active service, which immediately displays on their public detail modal, and can share their live `/?spot=<vendor_id>` link via Web Share / Clipboard or generate promotional posters via the existing **Vendor Marketing Kit** (`#ownerMarketingCard`).
- **Why Full Broadcasts Are Deferred:** BiteShark currently has Web Push outbox infrastructure scoped strictly to per-order **Pickup Pagers** (`pager_notification_subscriptions` keyed to capability UUIDs) and coarse customer nearby-alert preferences (`notification_settings`), with **no** vendor-follower push subscription table, per-vendor broadcast rate limiter, or moderation pipeline for mass push notifications.
- **Recommended Architecture When Prioritized:**
  1. Add an additive migration creating `vendor_follower_subscriptions` (`FORCE ROW LEVEL SECURITY` keyed to `app.user_id`) and `vendor_status_broadcasts` (capped at `<= 2` broadcasts per vendor per Pacific day, `<= 160` chars, blocked when `vendor_access_suspended` or `hidden_from_discovery`).
  2. Reuse `lib/webpush-crypto.js` and the lease-fenced worker pattern in `lib/pager-notifications.js` with a dedicated `vendor_broadcast_delivery` feature control in `FEATURE_CONTROLS_REGISTRY`.
  3. Include one-click RFC 8058 / capability-token unsubscribe on every delivered push payload.

---

## 2. Privacy-Preserving Vendor Analytics (`F-18` — Deferred)

- **What Shipped Today:** Only verified, real-time operational counts from authoritative PostgreSQL rows are shown: **Active Pickup Pagers** (`cooking` / `ready`), **Pending & Accepted Event Inquiries**, and **Saved Spots**. Zero estimated views, direction taps, or time-of-day traffic charts are displayed.
- **Why Commercial Analytics Are Deferred:** BiteShark collects zero customer browsing telemetry, profile-view counters, or Google Maps link-tap beacons (`GET /api/trucks` is ETag-cached and intentionally sessionless).
- **Recommended Architecture When Prioritized:**
  1. Introduce an opt-in, privacy-preserving daily aggregate counter table `vendor_daily_engagement_ rollups (vendor_id, metric_date_pacific, detail_opens, map_link_clicks, share_link_opens)` using privacy-safe server increments without storing visitor IPs, user IDs, or cross-vendor browsing histories.
  2. Disclose aggregated merchant metrics in `public/policies/privacy.html` prior to enabling collection behind a new `vendor_engagement_metrics` feature flag.

---

## 3. Public Vendor Menu Photo Upload Pipeline (`owner_menu_photo_upload` — Existing Feature Disclosure Retained)

- **What Shipped Today:** Retained BiteShark's explicit local-preview honesty disclosure on the **Business** tab (*"shown in this tab only — not uploaded to your public listing"*) and `photo_rights_basis` enforcement (`lib/discovery.js` suppresses unverified third-party food imagery).
- **Recommended Architecture When Prioritized:**
  1. Reuse `lib/photo-storage.js` (`sharp` magic-byte verification, `<= 5 MiB`, `<= 24 MP`, EXIF/GPS stripping, WebP display/thumb derivative encoding) with a dedicated persistent `vendor_public_photos` table and explicit operator `photo_rights_confirmed = true` attestation + `Admin: Mod` / `Top` takedown moderation before enabling `owner_menu_photo_upload`.

---

## 4. Multi-Shift Same-Day Schedule Windows & Complex Recurring Rules (`RRULE`)

- **What Shipped Today:** Vendors have three clean, non-conflicting layers in `lib/discovery.js#evaluateSchedulePrecedence`:
  1. **Live Check-In & Service Status** (`truck_settings`: `serving`, `opening_later`, `paused`, `sold_out`, `ended`)
  2. **Date-Specific Stops & Exceptions** (`owner_schedule`, with 1-tap Saved Spot autofill and decoupled `catering_unavailable`)
  3. **Regular Weekly Hours** (`owner_profiles.regular_weekly_hours`, `Mon`–`Sun`)
  Plus a vendor who ends a lunch shift can check in again the same evening in 1 tap (`Wrapped up for today` → `📍 I'm here — Check in`).
- **Why Pre-Scheduled Multi-Shift / Biweekly `RRULE` Engines Are Deferred:** `owner_schedule` enforces `UNIQUE (truck_id, service_date)`. Changing that primary uniqueness invariant would break `api/owner/schedule.js` and `api/bookings/create.js` (`FOR SHARE` single-row assumption). If split lunch/dinner pre-scheduled stops on future dates are needed later, add an additive `shift_slot SMALLINT NOT NULL DEFAULT 1` (`1..3`) column to `UNIQUE (truck_id, service_date, shift_slot)`.

---

## 5. Full Spanish (`es`) Localization (`F-19` — Deferred)

- **What Shipped Today:** All vendor cards, flex tabs, pills, and buttons use flexible auto-sizing (`min-height`, `flex-wrap`, `overflow-wrap: anywhere`) capable of `35–40%` Romance-language string expansion without clipping or horizontal overflow, and UI status/copy templates are centralized inside [`public/vendor-ops.js`](../../public/vendor-ops.js).
- **Recommended Architecture When Prioritized:** Build a shared, zero-dependency dictionary lookup (`public/i18n.js`) covering both customer and vendor surfaces simultaneously (including OTP sign-in, legal disclosures, and error codes in `api/` / `server/`) rather than shipping partial vendor-only machine translations.
