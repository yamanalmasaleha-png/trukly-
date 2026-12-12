# 00 — BiteShark Vendor Experience Redesign Documentation Index

- **Repository:** `yamanalmasaleha-png/trukly-` (`working/biteshark-vps`)
- **Product Mission:** *"Open BiteShark. Tell us where you are. Tell us when you're serving. We'll help customers find you."*
- **Canonical Engineering Cross-References:** [`docs/engineering/FRONTEND-MAP.md`](../engineering/FRONTEND-MAP.md), [`docs/engineering/BACKEND-MAP.md`](../engineering/BACKEND-MAP.md), [`docs/engineering/API-CONTRACTS.md`](../engineering/API-CONTRACTS.md), [`docs/engineering/DATA-MODEL.md`](../engineering/DATA-MODEL.md), [`docs/engineering/AUTH-AND-PERMISSIONS.md`](../engineering/AUTH-AND-PERMISSIONS.md), [`docs/engineering/domains/vendor-onboarding-and-admin.md`](../engineering/domains/vendor-onboarding-and-admin.md), [`CTR-VENDOR-DAILY-OPERATIONS`](../engineering/generated/CONTRACTS-CATALOG.md)

---

## Package Directory

| Document | Scope & Evidence |
|---|---|
| [`01_EXISTING_SYSTEM_MAP.md`](01_EXISTING_SYSTEM_MAP.md) | Pre-change code-intelligence audit tracing existing routes, symbols, tables, permissions, style-guide constraints, and baseline drift across 13 dimensions. |
| [`02_BASELINE_UI_AUDIT.md`](02_BASELINE_UI_AUDIT.md) | Live Headless Chrome + PostgreSQL baseline audit (`6d1e7e2`) proving zero above-the-fold operational controls, `360px` horizontal overflow, `/vendor` `404`, and preview desync (`screenshots/before/01..11`). |
| [`03_FEATURE_INTEGRATION_MATRIX.md`](03_FEATURE_INTEGRATION_MATRIX.md) | Requirement-to-architecture classification (`F-01`..`F-19`: `Existing`, `Reorganization`, `Extension`, `New`, `Dependent`, `Deferred`) tracing every requirement to code, tests, and final status. |
| [`04_IMPLEMENTATION_PLAN.md`](04_IMPLEMENTATION_PLAN.md) | Phased execution blueprint (Phases B–G) preserving `REGISTERED_DOMAIN_ROUTE_COUNT === 30`, N-1 rollback safety, and `decisions.json` blankness. |
| [`05_UI_AND_INTERACTION_SPECIFICATION.md`](05_UI_AND_INTERACTION_SPECIFICATION.md) | `/vendor` entry continuity, 4-tab IA (`Today`, `Schedule`, `Customers`, `Business`), all 8 daily shift states, and `#vendorCheckinModal` interaction rules. |
| [`06_API_AND_DATA_CHANGES.md`](06_API_AND_DATA_CHANGES.md) | Family A `/api/vendor/*` endpoint specifications, compatible `api/owner/schedule` + `lib/discovery.js` refinements, and additive migration `031_vendor_operations_and_saved_locations.sql`. |
| [`07_PERMISSIONS_AND_SECURITY.md`](07_PERMISSIONS_AND_SECURITY.md) | 6-role RBAC matrix (`Anonymous`, `Customer`, `Vendor Staff`, `Vendor Owner`, `Admin: Mod`, `Admin: Top`), PostgreSQL `FORCE ROW LEVEL SECURITY` on `vendor_saved_locations`, geolocation privacy, and preview locks. |
| [`08_IMPLEMENTATION_LOG.md`](08_IMPLEMENTATION_LOG.md) | Chronological Phase A–G engineering log, visual audit refinements, and code-registry analyzer updates. |
| [`09_BROWSER_TEST_REPORT.md`](09_BROWSER_TEST_REPORT.md) | Scenario-by-scenario live Headless Chrome + PostgreSQL E2E report (`tests/vendor-experience-browser.e2e.cjs`, `5/5` phases passed, `18` after screenshots). |
| [`10_REGRESSION_TEST_REPORT.md`](10_REGRESSION_TEST_REPORT.md) | Full-repository verification ledger across all `17` PostgreSQL integration suites, `4` browser E2E suites, `7` offline unit/registry/style-guide suites, and `package.json` scripts. |
| [`11_SCREENSHOT_INDEX.md`](11_SCREENSHOT_INDEX.md) | Direct visual comparison index for `11` baseline (`before/`) and `18` redesigned (`after/`) screenshots across `360×800` through `1280×900`. |
| [`12_DEFERRED_FEATURES_AND_ROADMAP.md`](12_DEFERRED_FEATURES_AND_ROADMAP.md) | Explicit engineering roadmaps for deferred follower push broadcasts (`F-17`), commercial vendor analytics (`F-18`), public menu photo storage, multi-shift future scheduling, and Spanish (`es`) i18n (`F-19`). |
| [`13_FINAL_HANDOFF.md`](13_FINAL_HANDOFF.md) | Deployment, N-1 rollback safety, style-guide provisional decisions reminder (`DEC-VNDOPS-*`), and operator handoff guide. |

---

## Follow-On Refinement Packages

| Package | Scope & Evidence |
|---|---|
| [`P-P1-usability/00_INDEX.md`](P-P1-usability/00_INDEX.md) | **P-P1 Vendor Experience Usability Audit & Refinement** — 7-viewport visual audit, 17-workflow friction measurements, 11 verified UX fixes (`P1-UX-001`..`P1-UX-011`), uncertain-write reconciliation, `200%` enlarged-text `rem` scaling, before/after visual comparisons, and physical iOS/Android test guide for Matt & Yaman. |
