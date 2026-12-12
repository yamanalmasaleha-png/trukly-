# 10 — Full Repository Regression, Database & Code-Registry Verification Report

- **Repository:** `yamanalmasaleha-png/trukly-` (`working/biteshark-vps`)
- **Base Commit:** `6d1e7e21b073aac79f9f8ae4a3f4cfa0715a500e` (working tree with Vendor Experience Redesign + Migration `031`)
- **Environment:** Windows (`win32 x64`), Node.js `v24.19.0`, real disposable PostgreSQL `19.0` (`NOSUPERUSER NOBYPASSRLS` runtime role + migrator role), real Headless Chrome `158.0.8127.108`.

---

## 1. Fast Offline Unit, Style Guide & Code Registry Suites (`npm run test:unit`)

| Exact Command | Exit Code | Result & Coverage |
|---|---|---|
| `node tools/code-registry/cli.mjs generate-docs` | `0` | Regenerated all AST symbol, route (`130` routes), frontend (`667` DOM IDs), schema (`31` migrations, `60` tables, `72` RLS policies), contract (`14` `CTR-*`), and drift inventories (`0` JS parse failures). |
| `node tools/code-registry/cli.mjs validate` | `0` | Verified determinism, recursive JSON schemas, contract-to-symbol/route/table/test links, and zero newly introduced drift (`10` baseline items, `0` unaccepted findings). |
| `node tests/code-registry.test.cjs` | `0` | **PASS** — AST scanner, route permissions, SQL reconstructor, schema validator, and drift governance verified. |
| `node tools/style-guide/cli.mjs validate` | `0` | **PASS** — `decisions.json` remains `0 / 773` approved (`100%` untouched `null` values). |
| `node tests/style-guide.test.cjs` | `0` | **PASS** — All 9 Section 20.J style-guide determinism & blank-baseline checks succeeded. |
| `node tests/pager-demo.test.cjs` | `0` | **PASS** — One-tap pager demo, guided progress, pause, replay, and real-order isolation verified. |
| `node tests/listing-verification.cjs` | `0` | **PASS** — 59 unified Sonoma listings, BiteShark branding hygiene, `REGISTERED_DOMAIN_ROUTE_COUNT === 30`, JS syntax, and VM Owner Mode preview compatibility verified. |
| `node tests/map-resilience.test.cjs` | `0` | **PASS** — Tile provider allowlist, zoom bounds, fail-safe config, and service-worker cache hygiene verified. |
| `node tests/vps-platform-contract.test.cjs` | `0` | **PASS** — VPS-only package, explicit 30-route domain inventory, same-origin auth bridge, and concurrent identity isolation verified. |
| `node tests/staging2-ctl-security.test.cjs` | `0` | **PASS** — `biteshark-staging2-ctl` argument validation, path isolation, and log redaction verified. |

---

## 2. Real PostgreSQL 19 Integration Suites (`17 / 17` Passed)

Every suite provisioned an isolated disposable UTF-8 PostgreSQL database, applied all `31` migrations (`001`..`031`), verified least-privilege runtime role grants/revokes, and tore down cleanly:

| Exact Command | Exit Code | Result |
|---|---|---|
| `node tests/vendor-experience.integration.cjs` | `0` | **PASS (`6/6`)** — `/vendor` redirects & robots, 6-role RBAC + cross-vendor isolation + `Mod` preview + `Top` AoB, `FORCE RLS` on `vendor_saved_locations`, atomic check-in & discovery parity, lifecycle transitions + walk-up/catering decoupling, and owner-only weekly hours. |
| `node tests/p1-unified-discovery.integration.cjs` | `0` | **PASS (`8/8`)** — 59-listing catalog parity, live/schedule precedence, Pacific overnight & DST transitions, ETag/304/`fresh=1` caching, and `503` DB outage guards. |
| `node tests/backend-hardening.integration.cjs` | `0` | **PASS (`8/8`)** — Vendor scoping, Pacific booking concurrency locks (including raw SQL `owner_schedule` `NULL` `catering_unavailable` inheritance), `community_reviews` `FORCE RLS`, and two-tier rollback safety. |
| `node tests/standalone-runtime-auth.integration.cjs` | `0` | **PASS (`8/8`)** — Migration idempotency (`31` -> `0`), OTP challenges, `__Host-` session cookies, CSRF, and rate limits. |
| `node tests/auth-email-delivery.integration.cjs` | `0` | **PASS** — Resend/webhook HTTPS delivery, staging recipient allowlists, and zero silent mailbox fallback. |
| `node tests/admin-governance.integration.cjs` | `0` | **PASS** — `Admin: Top` vs `Mod` RBAC, magic-byte onboarding evidence, vendor restrictions, and Act-on-Behalf auditing. |
| `node tests/invitation-workflow.integration.cjs` | `0` | **PASS** — Vendor staff & admin invitations, `pending_top_approval`, token hashing, and resend cooldowns. |
| `node tests/pager-notifications.integration.cjs` | `0` | **PASS** — Capability UUID privacy, RFC 8291 Web Push encryption, and lease-fenced worker delivery. |
| `node tests/support-feedback.integration.cjs` | `0` | **PASS** — `BS-001xxx` tickets, `vendor_service` sharing scope, and incident links (including incremental migration `025`..`031` verification). |
| `node tests/feature-controls.integration.cjs` | `0` | **PASS** — Live DB switches, DAG parent-child propagation, and `expected_revision` concurrency. |
| `node tests/legal-readiness.integration.cjs` | `0` | **PASS** — 14+ Pacific age policy, `/policies/*`, and readiness item tracking. |
| `node tests/urgent-pilot-security.integration.cjs` | `0` | **PASS (`13/13`)** — Last-Top-Admin triggers, column-bound triggers, and row-lock serialization. |
| `node tests/diagnostics-and-reliability.integration.cjs` | `0` | **PASS** — Incident fingerprinting, PII redaction, and retention cleanup. |
| `node tests/customer-exploration.integration.cjs` | `0` | **PASS** — Visit Journal, `sharp` EXIF stripping, photo reconciliation, badges, weekly challenges, and trails. |
| `node tests/customer-profile-sharing.integration.cjs` | `0` | **PASS** — Private profile, Greatest Hits collections, 18+ sharing attestation, `/s/<token>` unlisted links, and scoped moderation. |
| `node tests/admin-test-customer.integration.cjs` | `0` | **PASS** — Platform-Admin (`Top` + `Mod`) synthetic customer sandbox overlay isolation. |
| `node tests/style-guide-admin.integration.cjs` | `0` | **PASS** — `/admin#style-guide` RBAC, completion tracking, hosted Markdown rendering, reset, and mock GitHub Git Data API push. |

---

## 3. Real Headless Chrome + PostgreSQL Browser E2E Suites (`4 / 4` Executed & Passed)

| Exact Command | Exit Code | Result |
|---|---|---|
| `node tests/vendor-experience-browser.e2e.cjs` | `0` | **PASS (`5/5`)** — Complete vendor redesign E2E + 5-viewport layout/touch/keyboard audit + 18 visual audit screenshots. |
| `node tests/discovery-browser.e2e.cjs` | `0` | **PASS (`3/3`)** — Customer 59-listing discovery + legacy `#ownerScreen` profile/GPS/schedule backward-compatibility flow + customer refresh. |
| `node tests/admin-portal-browser.e2e.cjs` | `0` | **PASS (`5/5`)** — `/admin` `Mod` & `Top` governance, read-only Vendor Viewpoint Preview, and audited `Top` Act-on-Behalf. |
| `node tests/welcome-experience-browser.e2e.cjs` | `0` | **PASS (`8/8`)** — First-visit welcome, vendor intro handoff, 90-day preference cookie, deep-link bypass, and `320px`/`200%`-zoom reflow. |

---

## 4. Explicitly Unrun / Environment-Specific Suites

- **`node tests/install-staging-release.test.cjs` (`npm run test:deploy`):** Not run on this Windows host because `deploy/install-staging-release.sh` targets Linux `bash` + `tar` + `flock` + `systemd` simulation.
- **Live Hosted Staging (`staging.biteshark.live` / `staging2.biteshark.live`) & Physical iOS/Android Hardware:** Not deployed or tested against remote VPS environments per repository standing boundaries (`AGENTS.md` §2).
