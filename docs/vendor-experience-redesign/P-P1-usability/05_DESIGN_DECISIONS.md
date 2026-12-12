# 05 — P-P1 Provisional Design Decisions & Style-Guide Compliance

> [!IMPORTANT]
> **Unapproved Style-Guide Governance (`AGENTS.md` §1.3):**
> `docs/engineering/style-guide/decisions.json` remains untouched at **`0 / 773` approved decisions (`100%` `null`)**. No fields in `decisions.json` were populated or self-approved during P-P1. Every visual and layout refinement below is explicitly marked **Provisional** under `CMP-DOM-VENDOR-OPS` pending Matt and Yaman's formal review.

---

## 1. Existing Design Tokens & Components Reused

- **Palette (`public/color-calm.css` & `public/theme.css`):** Reused `--cream`, `--trk-paper`, `--trk-green`, `--trk-sage`, `--trk-soft`, `--trk-border`, `--trk-rust`, `--ink`, and `--muted` without introducing any new color variables or external CSS libraries.
- **Typography:** Reused `Fredoka` headings and `DM Sans` body/UI controls, migrating `public/vendor-ops.css` from fixed `px` sizes to `rem` units (`1rem = 16px` default root).
- **Feedback & Modals (`public/diagnostics-client.js` & `public/role-experience.js`):** Reused `.bs-feedback-banner` (`bs-tone-ok`, `bs-tone-warn`, `bs-tone-err`), `window.openAppModal` / `window.closeAppModal` focus trapping and background `inert` locking, and canonical `window.cardHTML` inside `#vopsCanonicalCardMount`.

---

## 2. Provisional P-P1 Visual & Interaction Decisions (`CMP-DOM-VENDOR-OPS`)

| Provisional ID | Surface | Provisional Decision | Usability Evidence / Rationale | Questions Reserved for Matt & Yaman (`COMPLETION-REMINDER.md`) |
|---|---|---|---|---|
| **`DEC-VNDOPS-P1-01`** | Mobile Topbar in Vendor Hub (`body.vops-screen-active`) | Hide customer-only browsing-area filter row (`#locationPillBtn`) on mobile/short viewports while `#ownerScreen` is active (`--header: 62px` instead of `112px`). | `#locationPillBtn` filters customer discovery (`#discoverScreen`) and consumed `50px` of fixed vertical height across every vendor tab, contributing directly to CTA clipping on `320×568` and `844×390`. | Confirm whether Vendor Hub should permanently use the single-row `62px` header on mobile (`DEC-LAYOUT-*`). |
| **`DEC-VNDOPS-P1-02`** | Sticky 4-Tab Bar (`#vendorOpsTabs`) | Pin `.vops-tabs` with `position: sticky; top: 0` inside `#ownerScreen` on viewports with `min-height: 480px`, and allow `flex-wrap: wrap` so `200%` enlarged system text wraps into a 2×2 pill grid instead of truncating with `...`. | Eliminates `700px+` upward scrolling on `Schedule`, `Customers`, and `Business` while preserving full vertical space on `390px`-tall landscape phones. | Confirm whether sticky top pills remain preferred over a dedicated vendor bottom tab bar (`DEC-NAV-*`). |
| **`DEC-VNDOPS-P1-03`** | Check-In Modal Progressive Disclosure & Sticky Footer (`#vendorCheckinModal`) | Keep Spot Pickers, GPS button, Location field, and Today's Hours immediately visible; group Arrival Note, Spot Search, Custom Expiry, and Exact Coordinates inside `<details id="vopsCheckinOptionalDetails">`; anchor `#vopsPublishCheckinBtn` in `.vops-modal-sticky-footer`. | Reduced check-in modal scroll requirement on `390×844` from `721px` to `0px` and form height from `1,573px` to `1,007px`. | Confirm preferred default collapsed vs expanded state for Arrival Note if vendors adopt daily specials heavily (`DEC-MODAL-*`). |
| **`DEC-VNDOPS-P1-04`** | Active Service Button Hierarchy (`#vopsLiveControlsArea`) | Split active controls into **Routine Updates** (`📍 Change location`, `🕒 Change hours`, `📤 Share location`) above a dashed divider and **`SERVICE STATUS`** (`⏸ Pause service`, `🚫 Sold out`, `⏹ End today's service`) below (`50px` vertical separation), plus inline `Edit` next to active hours and hiding duplicate `#vopsTodayHoursCard` while live. | Brought primary active controls above the fold (`Y = 767–815px <= 844px`), prevented accidental `Pause` taps next to `Share`, and removed duplicate hours cards. | Confirm warning/danger button surface tokens (`DEC-COLOR-*`, `DEC-BTN-*`) once `decisions.json` is finalized. |
| **`DEC-VNDOPS-P1-05`** | Short Landscape Phone Compaction (`@media (max-height: 460px) and (orientation: landscape)`) | Condense `.vops-header` to a single horizontal identity + controls row (`40px` height) while maintaining `>= 48px` touch targets on tabs and primary CTA. | Brought `#vopsPrimaryCheckinBtn` from `ctaBottom = 497px` (`+107px` clipped) to `313px <= 390px` (`0px` scroll). | Confirm landscape density thresholds (`DEC-LAYOUT-*`). |

---

## 3. Spanish Localization Readiness Notes (Deferred Feature Prep)

While full Spanish (`es-US`) translation is out of scope for P-P1 (Section 3), layout and copy changes were built to accommodate longer Spanish strings (~20–30% character expansion):
- `.vops-tabs` uses `flex: 1 1 auto; flex-wrap: wrap` rather than rigid equal-width `1fr` columns so labels like *Horario*, *Clientes*, and *Negocio* never clip.
- Status badges and action buttons use `min-height` (`48px`–`54px`) with `height: auto` and flexible padding rather than fixed heights.
- Removed English-only engineering idioms (*"directory projection"*, *"TTL"*, *"quick manual override"*) in favor of direct operational nouns and verbs.
