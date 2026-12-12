# 09 — Physical iOS & Android Field Verification Guide (For Matt & Yaman)

> [!IMPORTANT]
> **No Emulation Substitution (Section 21):**
> Automated Headless Chrome viewport emulation (`320×568` through `1280×900`) has been completed and verified, **but browser emulation is not physical device testing**. Real outdoor GPS hardware, iOS Safari / Android Chrome virtual keyboards, installed PWA standalone chrome, cellular handoffs, and direct Sonoma sunlight readability must be verified on real handheld devices by Matt and Yaman using this checklist.

---

## 1. Tester & Device Session Header (Fill Before Starting)

| Field | Device 1 (iOS — e.g. iPhone Safari + Installed PWA) | Device 2 (Android — e.g. Chrome + Installed PWA) |
|---|---|---|
| **Tester Name & Date** | | |
| **Device Model & OS Version** | | |
| **Browser & Version / PWA Mode** | | |
| **Screen Brightness & Environment** | *(e.g. Outdoors, direct sun, 100% brightness)* | *(e.g. Shaded food park / truck cab)* |
| **Network Condition** | *(e.g. 5G / Weak 1–2 bar LTE / Wi-Fi)* | |
| **Target Environment & Release SHA** | `https://staging.biteshark.live` *(after P-P1 deploy authorization)* | `https://staging.biteshark.live` |

---

## 2. Test Account & Safety Requirements

1. **Never mutate an unclaimed or real operating vendor's listing during testing.** Use an authorized staging test vendor account (`Vendor Owner` and `Vendor Staff` accounts on `staging.biteshark.live`) plus a second incognito browser tab as an anonymous **Customer** (`https://staging.biteshark.live/`) to confirm customer-facing parity.
2. **Access Entry Points to Test:**
   - Direct vendor URL: `https://staging.biteshark.live/vendor`
   - Installed Home Screen PWA shortcut (`Add to Home Screen` on iOS Safari / `Install app` on Android Chrome → test the **Vendor Check-In** / **Vendor Hub** manifest shortcut).

---

## 3. Step-by-Step Field Test Scenarios

### Test F-01: Outdoor GPS Check-In & Mobile Virtual Keyboard
1. Stand outdoors (or inside a parked vehicle/food truck), open `/vendor` with **one hand**, and confirm `📍 I'm here — Check in` is immediately visible without scrolling.
2. Tap `📍 I'm here — Check in` → tap `⌖ Use my current location` → grant browser location permission.
3. Tap into `Location name or street address *` so the **iOS/Android virtual keyboard** opens.
4. **Expected Outcome:**
   - GPS coordinates resolve within `~2–8s` and display *"✓ Map pin coordinates confirmed — customers can tap straight to your exact spot."* plus the draggable mini-map pin.
   - While the mobile keyboard is open, typing into `Location` or `Optional → Arrival note` keeps the focused field visible, and `Go live on BiteShark` remains reachable via the sticky modal footer without getting trapped behind fixed chrome.
5. Tap `Go live on BiteShark` (even if `Opens at` was preset slightly later than right now).
6. **Expected Outcome:** Dashboard immediately shows **`● Live & serving`** (`open: true` in your incognito Customer tab).
- **Observations / Pass / Fail:** `___________________________________________________________`

### Test F-02: Direct Sunlight Readability & One-Handed Active Controls
1. Step into direct outdoor sunlight viewing the active **`Today`** dashboard (`● Live & serving`).
2. Using **one thumb only**, locate `📍 Change location`, `🕒 Change hours`, and `📤 Share location`, then scroll slightly to inspect `SERVICE STATUS` (`⏸ Pause service`, `🚫 Sold out`, `⏹ End today's service`).
3. Tap `⏸ Pause service`, verify the yellow **`↩ Undo — Resume serving`** banner appears at the top, and tap `↩ Undo — Resume serving`.
4. **Expected Outcome:** Text contrast (`#234B3A` / `#FFFDF7` and `#FFF0C7` / `#5E3D00`) remains legible in glare; thumb never accidentally triggers `Pause` or `End service` while reaching for `Share location`; 1-tap `Undo` immediately restores `● Live & serving`.
- **Observations / Pass / Fail:** `___________________________________________________________`

### Test F-03: Native Time Pickers & 10-Second Closing-Time Change
1. On active `Today`, tap `Edit` next to Today's hours (or `🕒 Change hours`).
2. Test both the `+1 hr later` quick chip and the native iOS wheel / Android clock `<input type="time">` picker on `#vopsQuickCloses`, then tap `Save today's hours`.
3. **Expected Outcome:** Completes in `<= 10 seconds`; active hours and auto-expiration time update immediately on both `Today` and the incognito Customer listing card.
- **Observations / Pass / Fail:** `___________________________________________________________`

### Test F-04: Share Current Location Deep Link (`/?spot=<vendor>`)
1. Tap `📤 Share location` on `Today` (triggers native iOS/Android Web Share sheet if supported, or copies URL).
2. Open the shared URL (`https://staging.biteshark.live/?spot=<vendor_id>`) in an anonymous Customer browser (even one that previously cached BiteShark!).
3. **Expected Outcome:** Customer browser bypasses stale cache (`?fresh=1`), opens the vendor's detail sheet directly, and displays `VENDOR LIVE TODAY`, the live address, and any arrival note.
- **Observations / Pass / Fail:** `___________________________________________________________`

### Test F-05: Weak Cellular / Airplane-Mode Drop & Uncertain-Outcome Recovery
1. Open `📍 Change location`, select a Saved Spot (verify *Remember this spot* hides automatically), then **toggle Airplane Mode ON** (or throttle to severe packet loss) and tap `Go live on BiteShark`.
2. Toggle **Airplane Mode OFF** once cellular/Wi-Fi reconnects.
3. **Expected Outcome:**
   - While offline, the modal stays open with 100% of entered text preserved and truthfully states your public listing has not been updated (or, if Airplane Mode was flipped mid-request after sending, displays *"Connection dropped before BiteShark could confirm..."* with **`↻ Verify live status`**).
   - Reconnecting clears the offline warning and allows 1-tap `Verify live status` or `Go live on BiteShark` without retyping a single character.
- **Observations / Pass / Fail:** `___________________________________________________________`

### Test F-06: Device Lock/Unlock, Backgrounding & Session Continuity
1. Leave `/vendor` open while `● Live & serving`, **lock the phone screen for 2+ minutes** (or switch to Messages/Instagram/Camera and return), then unlock/reopen the browser or installed PWA.
2. Also close the tab completely and reopen `/vendor` (and `/` if *"Remember my choice on this device"* was checked on Welcome).
3. **Expected Outcome:**
   - Returning from background/unlock silently refreshes `/api/vendor/operations` (`visibilitychange` hook) without flashing an onboarding screen or losing the vendor session.
   - Reopening `/` with `bs_start_pref=vendor` lands straight on `Today`.
- **Observations / Pass / Fail:** `___________________________________________________________`

### Test F-07: Installed PWA Standalone Mode & Safe Areas
1. Install BiteShark to the iOS / Android Home Screen and launch from the Home Screen icon.
2. Scroll down `Schedule` and `Customers`, issue a test pickup ticket (`#99`), mark it `Ready`, and test sticky `#vendorOpsTabs` + bottom toast clearance above the iOS Home Indicator bar.
3. **Expected Outcome:** Topbar and sticky 4-tab bar clear the status bar/Dynamic Island; bottom sticky modal button and `#toast` clear `env(safe-area-inset-bottom)` without clipping.
- **Observations / Pass / Fail:** `___________________________________________________________`

---

## 4. Screenshot Capture & Bug Reporting Template

- **How to capture screenshots:**
  - **iOS:** Press **Side Button + Volume Up** simultaneously.
  - **Android:** Press **Power + Volume Down** simultaneously.
- **Severity Classification:**
  - **`S1 — Blocker`:** Vendor cannot publish location/hours, wrong public status shown to customers, or data/permission leak.
  - **`S2 — High`:** Workflow requires workaround, keyboard covers submit button, GPS fails silently, or severe sunlight illegibility.
  - **`S3 — Medium`:** Extra taps/scrolling, awkward wrapping, or confusing wording that slows an operator down.
  - **`S4 — Low`:** Minor spacing or visual polish item.
- **Bug Report Format (paste into team channel or GitHub issue):**
  - **Device / OS / Browser / PWA or Tab:**
  - **Test ID & Vendor ID (`F-01`..`F-07`):**
  - **Severity (`S1`–`S4`):**
  - **What happened vs Expected:**
  - **Attached Screenshot + `Ref: corr_...` (if shown):**
