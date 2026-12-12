# 13 — Final Engineering Handoff, Style Guide Reminder & Deployment Guide

- **Repository:** `yamanalmasaleha-png/trukly-` (`working/biteshark-vps`)

---

## 1. Style Guide Status & Concise Team Reminder (`DEC-VNDOPS-*`)

Per `AGENTS.md` §1.3 and [`docs/engineering/style-guide/COMPLETION-REMINDER.md`](../engineering/style-guide/COMPLETION-REMINDER.md):
- [`docs/engineering/style-guide/decisions.json`](../engineering/style-guide/decisions.json) remains **untouched** at `0 / 773` approved (`759` unanswered, `14` unconfirmed, all values `null`), verified by `npm run style-guide:validate` and `node tests/style-guide.test.cjs`.
- All new vendor operations UI styling in [`public/vendor-ops.css`](../../public/vendor-ops.css) is explicitly marked **provisional** (`CMP-DOM-VENDOR-OPS`) and inherits BiteShark's established `public/color-calm.css` tokens (`--trk-paper`, `--trk-green`, `--trk-sage`, `--trk-border`, `--trk-soft`, `--trk-rust`, `--cream`, `--ink`, `--muted`) and `Fredoka` / `DM Sans` typography.
- **Unanswered Style Guide Questions Relevant to Vendor Surfaces (for Matt & Yaman when ready):**
  - `DEC-VNDOPS-*` (`CMP-DOM-VENDOR-OPS` in `domain-components.md`): Final approved semantic badge tokens for vendor shift states (`Live & serving`, `Opening later`, `Paused`, `Sold out`, `Ended`), tab bar active pill styling, and check-in modal density.
  - `DEC-BTN-*` / `DEC-FRM-*` / `DEC-DLG-*`: Approved operational touch-target heights (provisional implementation uses `48–56px`) and dialog sheet transitions.

---

## 2. Release, Migration & N-1 Rollback Considerations

1. **Forward-Only Additive Migration (`031_vendor_operations_and_saved_locations.sql`):**
   - Applies cleanly on top of `001`..`030` via `node scripts/run-migrations.cjs --app-role <role>`.
   - Automatically grants `SELECT, INSERT, UPDATE, DELETE` on `public.vendor_saved_locations` to `<appRole>` under `ENABLE` + `FORCE ROW LEVEL SECURITY` (`NOSUPERUSER NOBYPASSRLS`).
2. **Safe Symlink Rollback (`install-staging-release.sh --rollback`):**
   - All columns added in `031` (`truck_settings.service_status`, `truck_settings.location_note`, `owner_schedule.catering_unavailable`, `owner_profiles.regular_weekly_hours`) are **nullable** with non-breaking `CHECK` constraints, so rolling the `/srv/*/current` symlink back to an `N-1` release continues to read and write `truck_settings`, `owner_schedule`, and `owner_profiles` without errors.
   - Conversely, if the new code runs briefly before `031` finishes applying in an operator test environment, `lib/discovery.js`, `api/owner/location.js`, `api/owner/schedule.js`, `api/bookings/create.js`, and `api/trucks/availability.js` catch PostgreSQL `42703` (`undefined_column`) and fall back gracefully.
3. **Domain Route & Static Cache Hygiene:**
   - `REGISTERED_DOMAIN_ROUTE_COUNT === 30` in `server/routes.js` is unchanged (`/api/healthz` continues reporting `domain_routes: 30`).
   - `/vendor-ops.css` and `/vendor-ops.js` are registered in `NO_CACHE_STATIC_FILES` in `server/app.js` (`Cache-Control: no-cache, must-revalidate`) and excluded from offline stale caching, while `tests/` and `docs/` remain excluded from production tarballs where configured by `.gitattributes`.
4. **Staging / Production Boundaries:**
   - Do **not** deploy to `https://biteshark.live` (static holding page) without explicit launch authorization.
   - Coordinate migration sequence number `031` before merging any parallel `staging2` branch that allocates `031_*` (`npm run registry:validate` detects `MIGRATION_SEQUENCE_COLLISION` automatically).
