# 00 — BiteShark P-P1: Vendor Experience Usability Audit & Refinement Index

- **Repository & Branch:** `yamanalmasaleha-png/trukly-` (`working/biteshark-vps`)
- **Baseline Reference Commit:** `07adb4ff3e70072272ab04edc7ad4fd05b4187de`
- **Guiding Principle:** *"A vendor should be able to manage their daily public presence on BiteShark without having to think about how BiteShark works."*
- **Canonical Contract:** `CTR-VENDOR-DAILY-OPERATIONS` ([`docs/engineering/generated/CONTRACTS-CATALOG.md`](../../engineering/generated/CONTRACTS-CATALOG.md))

---

## P-P1 Documentation Package

| Document | Contents |
|---|---|
| [`01_CURRENT_STATE_AND_BASELINE.md`](01_CURRENT_STATE_AND_BASELINE.md) | 7-viewport visual baseline (`320×568`..`1280×900`), `200%` enlarged-text measurement, and 7-persona shortest-path evaluation on `07adb4ff3e70`. |
| [`02_FRICTION_REGISTER.md`](02_FRICTION_REGISTER.md) | Prioritized empirical register (`P1-UX-001`..`P1-UX-011`) linking screenshots, source symbols, severity, risk, acceptance criteria, and **`Verified`** status. |
| [`03_WORKFLOW_MEASUREMENTS.md`](03_WORKFLOW_MEASUREMENTS.md) | Baseline and post-refinement tap, modal, typing, scroll-pixel, and timing measurements across all 17 core vendor tasks. |
| [`04_IMPLEMENTATION_PLAN.md`](04_IMPLEMENTATION_PLAN.md) | Targeted 4-file engineering plan preserving the 4-tab IA, `/api/vendor/*` contracts, RBAC/RLS, and blank `decisions.json`. |
| [`05_DESIGN_DECISIONS.md`](05_DESIGN_DECISIONS.md) | Reused BiteShark tokens, provisional `DEC-VNDOPS-P1-01`..`05` decisions awaiting Matt & Yaman's sign-off, and Spanish (`es-US`) layout readiness. |
| [`06_IMPLEMENTATION_LOG.md`](06_IMPLEMENTATION_LOG.md) | File-by-file and symbol-by-symbol log across `lib/vendor-operations.js`, `public/index.html`, `public/vendor-ops.js`, and `public/vendor-ops.css`. |
| [`07_BROWSER_AND_ACCESSIBILITY_TESTS.md`](07_BROWSER_AND_ACCESSIBILITY_TESTS.md) | Exact test commands, durations, `0` exit statuses across PostgreSQL integration + 7-viewport Headless Chrome E2E + regression suites, and 9-point accessibility audit. |
| [`08_SCREENSHOT_COMPARISONS.md`](08_SCREENSHOT_COMPARISONS.md) | Indexed problem-to-fix analysis across `18` `screenshots/before/` and `20` `screenshots/after/` captures. |
| [`09_PHYSICAL_DEVICE_TEST_GUIDE.md`](09_PHYSICAL_DEVICE_TEST_GUIDE.md) | Actionable iOS & Android field verification checklist for Matt & Yaman (outdoor GPS, direct sunlight, 1-handed use, virtual keyboard, weak LTE, lock/unlock, PWA shortcuts). |
| [`10_REMAINING_ISSUES.md`](10_REMAINING_ISSUES.md) | Outstanding non-code checks, P-P2 concurrency/idempotency investigation targets, and P-P3 1-card Express Check-In enhancements. |
| [`11_FINAL_HANDOFF.md`](11_FINAL_HANDOFF.md) | Executive summary and complete `Verified` / `Implemented but Unverified` / `Deferred` classification ledger. |
