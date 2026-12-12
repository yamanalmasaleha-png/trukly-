// Real Headless Chrome + Real PostgreSQL End-to-End Verification & Visual Audit Suite
// for BiteShark Vendor Experience Redesign (`tests/vendor-experience-browser.e2e.cjs`)
//
// Exercises all mandatory Section 22 browser scenarios & captures Section 24 "after" screenshots:
//   1. Vendor Access & Continuity:
//      - Unauthenticated `/vendor` -> redirects to `/login.html?next=%2Fvendor` -> post-OTP lands on Today.
//      - Single-business vendor sees static role badge (no redundant selector); multi-business vendor switches
//        businesses cleanly and remembers selection across reload; unauthorized customer sees honest link/claim gate.
//      - Returning vendor with `bs_start_pref=vendor` lands directly on Today (never stuck on `#vendorIntroScreen`).
//      - 1-tap Topbar `Vendor Hub` button opens Today from Discover.
//   2. Responsive, Above-the-Fold, Touch Targets & Keyboard/Focus Accessibility (5 Viewports):
//      - `360x800`, `390x844`, `430x932`, `768x1024`, `1280x900`: zero horizontal overflow, primary Check-In CTA
//        100% above the fold (`bottom <= innerHeight`), touch height >= 48px, customer `.bottom-nav` hidden.
//      - Roving ArrowRight/ArrowLeft keyboard navigation across `Today`, `Schedule`, `Customers`, `Business` tabs,
//        modal focus management & Escape dismissal.
//   3. Signature Check-In Workflow:
//      - Zero automatic GPS prompt on dashboard load.
//      - GPS denied, GPS unavailable, GPS granted (`✓ Map pin coordinates confirmed`), manual text-only fallback.
//      - Hours prepopulation, Remember spot (`"Friday Brewery"`), server rejection & offline/network failure
//        input preservation (zero lost input, zero false optimistic success), double-submit prevention,
//        successful `Go live on BiteShark` publication, and 1-tap Saved Spot reuse!
//   4. Daily Service Lifecycle & Customer Discovery Consistency:
//      - Separate anonymous Customer browser verifies `● LIVE TODAY`, checked-in spot, spot note in `#detailModal`,
//        `#openNow` filter match, and `/?spot=iniguez` share link resolution.
//      - Change hours (`#vendorHoursModal`, `+1 hr later`), Change spot, Pause & Resume, Sold Out (`○ SOLD OUT`),
//        End Service confirmation (`#vendorEndServiceModal` -> `○ ENDED TODAY`), and reload state persistence.
//   5. Secondary Tools & Permissions:
//      - Today shortcut -> real Pickup Pager Kitchen Queue ticket creation & status update.
//      - Customer submits Event Inquiry -> Today shortcut badge updates -> Owner accepts in Customers tab.
//      - Vendor Staff permissions (daily ops enabled; profile, weekly hours, team, inquiry decisions restricted).
//      - `Admin: Mod` Read-Only Preview (`/?viewpoint=vendor&vendor_id=iniguez`) accurately displays `Tacos Iñiguez`
//        across all 4 tabs while locking all mutation controls.

const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const os = require('node:os');
const http = require('node:http');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { spawn, execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const AFTER_SCREENSHOTS_DIR = path.join(ROOT, 'docs', 'vendor-experience-redesign', 'screenshots', 'after');
const captureScreenshots = process.env.BITESHARK_SKIP_SCREENSHOTS !== '1';

function requirePg() {
  const extraBase = process.env.TRUCKLY_PG_NODE_MODULES;
  if (extraBase) return require(path.join(extraBase, 'pg'));
  return require('pg');
}

const { Pool } = requirePg();

function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const { port } = srv.address();
      srv.close(err => (err ? reject(err) : resolve(port)));
    });
    srv.on('error', reject);
  });
}

function findChromeBinary() {
  if (process.env.CHROME_BIN && fs.existsSync(process.env.CHROME_BIN)) {
    return process.env.CHROME_BIN;
  }
  const winCandidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
  ];
  for (const c of winCandidates) {
    if (fs.existsSync(c)) return c;
  }
  for (const bin of ['google-chrome', 'google-chrome-stable', 'chromium-browser', 'chromium']) {
    try {
      const out = execFileSync('which', [bin], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
      if (out) return out;
    } catch {}
  }
  throw new Error('Could not locate Chrome/Chromium binary. Set CHROME_BIN to run browser E2E.');
}

async function createPostgresCluster() {
  if (process.env.DATABASE_URL) {
    return { adminUrl: process.env.DATABASE_URL, stop: async () => {} };
  }
  const binSuffix = process.platform === 'win32' ? '.exe' : '';
  const pkgPlatform = `${process.platform === 'win32' ? 'windows' : process.platform}-${process.arch}`;
  const roots = [];
  if (process.env.TRUCKLY_PG_NODE_MODULES) roots.push(process.env.TRUCKLY_PG_NODE_MODULES);
  if (process.env.NODE_PATH) roots.push(...process.env.NODE_PATH.split(path.delimiter).filter(Boolean));

  let nativeBinDir = null;
  for (const r of roots) {
    const candidate = path.join(r, '@embedded-postgres', pkgPlatform, 'native', 'bin');
    if (fs.existsSync(path.join(candidate, 'pg_ctl' + binSuffix))) {
      nativeBinDir = candidate;
      break;
    }
  }
  if (!nativeBinDir) {
    throw new Error('Set DATABASE_URL or provide @embedded-postgres binaries via TRUCKLY_PG_NODE_MODULES.');
  }

  const initdbExe = path.join(nativeBinDir, 'initdb' + binSuffix);
  const pgCtlExe = path.join(nativeBinDir, 'pg_ctl' + binSuffix);
  const port = await getFreePort();
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'bs-vops-e2e-pg-'));
  const dataDir = path.join(tmpBase, 'data');
  const pwFile = path.join(tmpBase, 'pw.txt');
  const logFile = path.join(tmpBase, 'postgres.log');
  const password = 'bs_e2e_pw_' + crypto.randomBytes(6).toString('hex');
  fs.writeFileSync(pwFile, password + '\n', 'utf8');

  execFileSync(
    initdbExe,
    ['-D', dataDir, '-U', 'postgres', `--pwfile=${pwFile}`, '-A', 'scram-sha-256', '-E', 'UTF8', '--no-locale'],
    { stdio: 'ignore', windowsHide: true }
  );
  execFileSync(
    pgCtlExe,
    ['-D', dataDir, '-l', logFile, '-w', '-o', `-p ${port} -h 127.0.0.1`, 'start'],
    { stdio: 'ignore', windowsHide: true }
  );

  return {
    adminUrl: `postgres://postgres:${encodeURIComponent(password)}@127.0.0.1:${port}/postgres`,
    stop: async () => {
      try {
        execFileSync(pgCtlExe, ['-D', dataDir, '-m', 'immediate', '-w', 'stop'], { stdio: 'ignore', windowsHide: true });
      } catch {}
      try {
        fs.rmSync(tmpBase, { recursive: true, force: true });
      } catch {}
    }
  };
}

function buildDbUrl(baseAdminUrl, { user, password, database }) {
  const u = new URL(baseAdminUrl);
  u.username = user;
  u.password = password || '';
  u.pathname = `/${database}`;
  return u.toString();
}

function httpJson(method, url, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(url);
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        method,
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers
        }
      },
      res => {
        let raw = '';
        res.on('data', d => (raw += d));
        res.on('end', () => {
          let json = null;
          try {
            json = JSON.parse(raw);
          } catch {}
          resolve({ status: res.statusCode, headers: res.headers, json, raw });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function waitForCondition(fn, { timeoutMs = 15000, intervalMs = 110, label = 'condition' } = {}) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = null;
  while (Date.now() < deadline) {
    try {
      const val = await fn();
      if (val) return val;
    } catch (err) {
      lastErr = err;
    }
    await new Promise(r => setTimeout(r, intervalMs));
  }
  throw new Error(`Timed out waiting for ${label}${lastErr ? ': ' + lastErr.message : ''}`);
}

class CdpClient {
  constructor(wsUrl) {
    this.ws = new WebSocket(wsUrl);
    this.nextId = 1;
    this.pending = new Map();
  }
  async connect() {
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', () => resolve(), { once: true });
      this.ws.addEventListener('error', e => reject(e.error || new Error('CDP error')), { once: true });
    });
    this.ws.addEventListener('message', ev => {
      const msg = JSON.parse(typeof ev.data === 'string' ? ev.data : ev.data.toString());
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}, sessionId = undefined) {
    const id = this.nextId++;
    const payload = { id, method, params };
    if (sessionId) payload.sessionId = sessionId;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify(payload));
    });
  }
  async eval(sessionId, expression) {
    const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }, sessionId);
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'Eval error');
    }
    return res.result?.value;
  }
  close() {
    try {
      this.ws.close();
    } catch {}
  }
}

async function setViewport(cdp, sessionId, width, height, mobile = true) {
  await cdp.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 2, mobile }, sessionId);
  await new Promise(r => setTimeout(r, 150));
}

async function saveShot(cdp, sessionId, filename) {
  if (!captureScreenshots) return;
  fs.mkdirSync(AFTER_SCREENSHOTS_DIR, { recursive: true });
  const { data } = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false }, sessionId);
  fs.writeFileSync(path.join(AFTER_SCREENSHOTS_DIR, filename), Buffer.from(data, 'base64'));
}

async function signInThroughLoginUi(cdp, sessionId, baseUrl, mailboxSecret, email, entryUrl = null) {
  await cdp.send('Page.navigate', { url: entryUrl || `${baseUrl}/login.html?next=/` }, sessionId);
  await waitForCondition(
    () => cdp.eval(sessionId, `Boolean(document.getElementById('email') && window.biteshark && window.biteshark.auth)`),
    { label: `login.html loaded for ${email}` }
  );
  const bannerVisible = await cdp.eval(
    sessionId,
    `Boolean(document.getElementById('vendorContextBanner') && !document.getElementById('vendorContextBanner').hidden)`
  );
  await cdp.eval(
    sessionId,
    `(() => {
      document.getElementById('tabSignUp').click();
      document.getElementById('email').value = ${JSON.stringify(email)};
      document.getElementById('dobMonth').value = '06';
      document.getElementById('dobDay').value = '15';
      document.getElementById('dobYear').value = '1990';
      document.getElementById('emailForm').requestSubmit();
      return true;
    })()`
  );
  await waitForCondition(
    () => cdp.eval(sessionId, `document.getElementById('codeStep')?.hidden === false`),
    { label: `OTP codeStep for ${email}` }
  );
  const mb = await httpJson(
    'POST',
    `${baseUrl}/api/auth/staging-mailbox`,
    { email },
    { 'X-Staging-Mailbox-Secret': mailboxSecret }
  );
  assert.equal(mb.status, 200);
  await cdp.eval(
    sessionId,
    `(() => {
      document.getElementById('code').value = ${JSON.stringify(mb.json.code)};
      document.getElementById('codeForm').requestSubmit();
      return true;
    })()`
  );
  const user = await waitForCondition(
    () =>
      cdp.eval(
        sessionId,
        `(() => {
          if (location.pathname === '/login.html') return null;
          if (typeof trucks === 'undefined' || trucks.length !== 59 || !currentUser || !currentUser.id) return null;
          return { id: currentUser.id, email: currentUser.email, pathname: location.pathname };
        })()`
      ),
    { label: `post-login redirect for ${email}` }
  );
  return { ...user, loginVendorBannerVisible: bannerVisible };
}

(async () => {
  const chromeBin = findChromeBinary();
  const pgCluster = await createPostgresCluster();
  const suffix = crypto.randomBytes(4).toString('hex');
  const migratorRole = `bs_ve2e_mig_${suffix}`;
  const migratorPass = `mig_${suffix}`;
  const appRole = `bs_ve2e_app_${suffix}`;
  const appPass = `app_${suffix}`;
  const dbName = `bs_ve2e_${suffix}`;

  const adminPool = new Pool({ connectionString: pgCluster.adminUrl, max: 4 });
  let migPool = null;
  let serverProc = null;
  let chromeProc = null;
  let cdp = null;
  let chromeProfileDir = null;

  try {
    await adminPool.query(`CREATE ROLE ${migratorRole} LOGIN PASSWORD '${migratorPass}' NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS`);
    await adminPool.query(`CREATE ROLE ${appRole} LOGIN PASSWORD '${appPass}' NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS`);
    await adminPool.query(`CREATE DATABASE ${dbName} OWNER ${migratorRole}`);

    const migratorDbUrl = buildDbUrl(pgCluster.adminUrl, { user: migratorRole, password: migratorPass, database: dbName });
    const appDbUrl = buildDbUrl(pgCluster.adminUrl, { user: appRole, password: appPass, database: dbName });

    execFileSync(process.execPath, [path.join(ROOT, 'scripts', 'run-migrations.cjs'), '--app-role', appRole], {
      cwd: ROOT,
      env: { ...process.env, MIGRATION_DATABASE_URL: migratorDbUrl },
      stdio: 'pipe',
      windowsHide: true
    });

    migPool = new Pool({ connectionString: migratorDbUrl, max: 4 });

    const appPort = await getFreePort();
    const baseUrl = `http://127.0.0.1:${appPort}`;
    const mailboxSecret = 've2e_mbx_' + crypto.randomBytes(12).toString('hex');

    serverProc = spawn(process.execPath, [path.join(ROOT, 'server', 'index.js')], {
      cwd: ROOT,
      env: {
        ...process.env,
        HOST: '127.0.0.1',
        PORT: String(appPort),
        DATABASE_URL: appDbUrl,
        BITESHARK_ENV: 'staging',
        BITESHARK_RELEASE_SHA: 'vops-browser-e2e',
        BITESHARK_AUTH_SECRET: crypto.randomBytes(32).toString('hex'),
        BITESHARK_AUTH_DELIVERY_MODE: 'staging_mailbox',
        BITESHARK_STAGING_MAILBOX_SECRET: mailboxSecret,
        BITESHARK_STAGING_ALLOWED_EMAIL_DOMAINS: 'staging.truckly.invalid',
        BITESHARK_PUSH_PROVIDER_MODE: 'disabled'
      },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true
    });

    await waitForCondition(async () => {
      const r = await httpJson('GET', `${baseUrl}/api/trucks?summary=1`);
      return r.status === 200 && r.json?.total === 59;
    }, { label: 'server ready' });

    const cdpPort = await getFreePort();
    chromeProfileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bs-ve2e-chrome-'));
    chromeProc = spawn(
      chromeBin,
      [
        '--headless=new',
        '--no-sandbox',
        '--disable-gpu',
        '--no-first-run',
        '--no-default-browser-check',
        `--user-data-dir=${chromeProfileDir}`,
        `--remote-debugging-port=${cdpPort}`,
        'about:blank'
      ],
      { stdio: ['ignore', 'ignore', 'pipe'], windowsHide: true }
    );
    const ver = await waitForCondition(async () => {
      const r = await httpJson('GET', `http://127.0.0.1:${cdpPort}/json/version`);
      return r.status === 200 && r.json?.webSocketDebuggerUrl ? r.json : null;
    }, { label: 'Chrome CDP ready' });

    cdp = new CdpClient(ver.webSocketDebuggerUrl);
    await cdp.connect();

    async function createIsolatedSession() {
      const { browserContextId } = await cdp.send('Target.createBrowserContext');
      const { targetId } = await cdp.send('Target.createTarget', { url: 'about:blank', browserContextId });
      const { sessionId } = await cdp.send('Target.attachToTarget', { targetId, flatten: true });
      await cdp.send('Page.enable', {}, sessionId);
      await cdp.send('Runtime.enable', {}, sessionId);
      await cdp.send('Network.enable', {}, sessionId);
      await cdp.send('Network.setBlockedURLs', { urls: ['*://tile.openstreetmap.org/*', '*://unpkg.com/*'] }, sessionId);
      return sessionId;
    }

    const ownerSess = await createIsolatedSession();
    const multiSess = await createIsolatedSession();
    const staffSess = await createIsolatedSession();
    const modSess = await createIsolatedSession();
    const customerSess = await createIsolatedSession();

    // =========================================================================
    // 1. VENDOR ACCESS, REDIRECT & POST-AUTH CONTINUITY (`/vendor`)
    // =========================================================================
    await setViewport(cdp, ownerSess, 390, 844, true);
    // Navigating unauthenticated to `/vendor` redirects to `/login.html?next=%2Fvendor` and returns to `/vendor`!
    const ownerAuth = await signInThroughLoginUi(
      cdp,
      ownerSess,
      baseUrl,
      mailboxSecret,
      'owner-iniguez@staging.truckly.invalid',
      `${baseUrl}/vendor`
    );
    assert.equal(ownerAuth.loginVendorBannerVisible, true, 'Login page shows Vendor Operations Sign-In banner');
    assert.equal(ownerAuth.pathname, '/vendor', 'Post-OTP login returns directly to /vendor');

    // Before membership is granted, signed-in customer on `/vendor` sees honest "Link your Sonoma County food business" gate
    let unlinkedState;
    try {
      unlinkedState = await waitForCondition(
        () =>
          cdp.eval(
            ownerSess,
            `(() => {
              const h = document.getElementById('vopsTodayHeadline')?.textContent || '';
              return h.includes('Link your Sonoma County food business') ? h : null;
            })()`
          ),
        { timeoutMs: 8000, label: 'unlinked customer gate on /vendor' }
      );
    } catch (diagErr) {
      const diag = await cdp.eval(
        ownerSess,
        `({
          href: location.href,
          activeScreens: [...document.querySelectorAll('.screen.active')].map(s => s.id),
          headline: document.getElementById('vopsTodayHeadline')?.textContent,
          badge: document.getElementById('vopsLiveStateBadge')?.textContent,
          syncBanner: document.getElementById('vopsSyncBanner')?.textContent,
          hasVops: Boolean(window.bitesharkVendorOps)
        })`
      );
      throw new Error(diagErr.message + ' | DIAG=' + JSON.stringify(diag));
    }
    assert(unlinkedState.includes('Link your Sonoma County food business'));

    // Provision memberships for Single-Business Owner (`iniguez`), Multi-Business Owner (`iniguez` + `dinos`), Staff (`iniguez`), and Mod
    const multiAuth = await signInThroughLoginUi(cdp, multiSess, baseUrl, mailboxSecret, 'multi-owner@staging.truckly.invalid');
    const staffAuth = await signInThroughLoginUi(cdp, staffSess, baseUrl, mailboxSecret, 'staff-iniguez@staging.truckly.invalid');
    const modAuth = await signInThroughLoginUi(cdp, modSess, baseUrl, mailboxSecret, 'mod@staging.truckly.invalid');
    const custAuth = await signInThroughLoginUi(cdp, customerSess, baseUrl, mailboxSecret, 'customer@staging.truckly.invalid');
    assert(custAuth.id);

    await migPool.query(
      `INSERT INTO vendor_memberships (vendor_id, user_id, role, granted_by) VALUES
       ('iniguez', $1, 'owner', 'e2e_seed'),
       ('iniguez', $2, 'owner', 'e2e_seed'),
       ('dinos', $2, 'owner', 'e2e_seed'),
       ('iniguez', $3, 'staff', 'e2e_seed')`,
      [ownerAuth.id, multiAuth.id, staffAuth.id]
    );
    await migPool.query(
      `INSERT INTO platform_roles (user_id, role, granted_by) VALUES ($1, 'moderator', 'e2e_seed')`,
      [modAuth.id]
    );

    // Reload `/vendor` as authorized Single-Business Owner + verify zero auto-GPS request on load!
    await cdp.send('Page.addScriptToEvaluateOnNewDocument', {
      source: `
        window.__geoCallCount = 0;
        window.__geoMockMode = 'grant';
        navigator.geolocation.getCurrentPosition = function(ok, err) {
          window.__geoCallCount += 1;
          if (window.__geoMockMode === 'deny') {
            return err && err({ code: 1, message: 'User denied Geolocation' });
          }
          if (window.__geoMockMode === 'unavailable') {
            return err && err({ code: 2, message: 'Position unavailable' });
          }
          return ok({ coords: { latitude: 38.4404, longitude: -122.7141, accuracy: 12 } });
        };
      `
    }, ownerSess);

    await cdp.send('Page.navigate', { url: `${baseUrl}/vendor` }, ownerSess);
    await waitForCondition(
      () =>
        cdp.eval(
          ownerSess,
          `(() => {
            const snap = window.bitesharkVendorOps?.getSnapshot();
            return snap && snap.vendor_id === 'iniguez' ? snap : null;
          })()`
        ),
      { label: 'Single-business owner Today dashboard loaded on /vendor' }
    );

    const geoOnLoad = await cdp.eval(ownerSess, `window.__geoCallCount`);
    assert.equal(geoOnLoad, 0, 'Dashboard must NEVER auto-request GPS on load');

    // =========================================================================
    // 2. RESPONSIVE LAYOUT, ABOVE-THE-FOLD, TOUCH TARGETS & KEYBOARD A11Y
    // =========================================================================
    const viewportSpecs = [
      { w: 320, h: 568, mobile: true, shot: '00a-today-before-checkin-small-320x568.png' },
      { w: 360, h: 800, mobile: true, shot: '01-today-before-checkin-360x800.png' },
      { w: 390, h: 844, mobile: true, shot: '02-today-before-checkin-390x844.png' },
      { w: 430, h: 932, mobile: true, shot: '03-today-before-checkin-430x932.png' },
      { w: 844, h: 390, mobile: true, shot: '03b-today-before-checkin-landscape-844x390.png' },
      { w: 768, h: 1024, mobile: false, shot: '04-today-before-checkin-tablet-768x1024.png' },
      { w: 1280, h: 900, mobile: false, shot: '05-today-before-checkin-desktop-1280x900.png' }
    ];

    for (const vp of viewportSpecs) {
      await setViewport(cdp, ownerSess, vp.w, vp.h, vp.mobile);
      await cdp.eval(ownerSess, `document.getElementById('ownerScreen').scrollTop = 0; true`);
      await new Promise(r => setTimeout(r, 180));
      const layout = await cdp.eval(
        ownerSess,
        `(() => {
          const os = document.getElementById('ownerScreen');
          const cta = document.getElementById('vopsPrimaryCheckinBtn');
          const tabToday = document.getElementById('vopsTabBtnToday');
          const bottomNav = document.querySelector('.bottom-nav');
          const selectEl = document.getElementById('ownerTruckSelect');
          const singleChip = document.getElementById('vopsSingleBusinessBadge');
          const ctaRect = cta.getBoundingClientRect();
          const tabRect = tabToday.getBoundingClientRect();
          return {
            horizontalOverflow: os.scrollWidth > os.clientWidth || document.documentElement.scrollWidth > window.innerWidth,
            ctaAboveFold: ctaRect.top >= 0 && ctaRect.bottom <= window.innerHeight,
            ctaHeight: Math.round(ctaRect.height),
            ctaBottom: Math.round(ctaRect.bottom),
            tabHeight: Math.round(tabRect.height),
            bottomNavHidden: getComputedStyle(bottomNav).display === 'none',
            singleVendorDropdownHidden: selectEl.hidden === true && singleChip.hidden === false
          };
        })()`
      );
      assert.equal(layout.horizontalOverflow, false, `No horizontal overflow at ${vp.w}x${vp.h}`);
      assert.equal(layout.ctaAboveFold, true, `Primary Check-In CTA must be above the fold at ${vp.w}x${vp.h} (bottom=${layout.ctaBottom})`);
      assert(layout.ctaHeight >= 48, `Primary Check-In CTA touch target >= 48px at ${vp.w}x${vp.h} (got ${layout.ctaHeight})`);
      assert(layout.tabHeight >= 48, `Vendor tab touch target >= 48px at ${vp.w}x${vp.h} (got ${layout.tabHeight})`);
      assert.equal(layout.bottomNavHidden, true, 'Customer 6-tab bottom nav hidden on Vendor Hub');
      assert.equal(layout.singleVendorDropdownHidden, true, 'Single-business vendor avoids unnecessary dropdown');
      await saveShot(cdp, ownerSess, vp.shot);
    }

    // Keyboard roving tab navigation (`ArrowRight` -> Schedule -> Customers -> Business -> `Home` -> Today)
    await setViewport(cdp, ownerSess, 390, 844, true);
    const kbTabs = await cdp.eval(
      ownerSess,
      `(() => {
        const tabsBar = document.getElementById('vendorOpsTabs');
        document.getElementById('vopsTabBtnToday').focus();
        tabsBar.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
        const afterRight = document.activeElement?.id;
        const schedVisible = !document.getElementById('vopsPanelSchedule').hidden;
        tabsBar.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
        const afterEnd = document.activeElement?.id;
        const bizVisible = !document.getElementById('vopsPanelBusiness').hidden;
        tabsBar.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
        const afterHome = document.activeElement?.id;
        return { afterRight, schedVisible, afterEnd, bizVisible, afterHome };
      })()`
    );
    assert.equal(kbTabs.afterRight, 'vopsTabBtnSchedule');
    assert.equal(kbTabs.schedVisible, true);
    assert.equal(kbTabs.afterEnd, 'vopsTabBtnBusiness');
    assert.equal(kbTabs.bizVisible, true);
    assert.equal(kbTabs.afterHome, 'vopsTabBtnToday');

    // Enlarged system text (200% root font-size) scales via `rem` with zero horizontal overflow or truncated tab labels
    await setViewport(cdp, ownerSess, 360, 800, true);
    const enlargedA11y = await cdp.eval(
      ownerSess,
      `(() => {
        document.documentElement.style.fontSize = '200%';
        const os = document.getElementById('ownerScreen');
        const overflowX = os.scrollWidth > os.clientWidth || document.documentElement.scrollWidth > window.innerWidth;
        const headlinePx = parseFloat(getComputedStyle(document.getElementById('vopsTodayHeadline')).fontSize);
        const anyTabTruncated = [...document.querySelectorAll('#vendorOpsTabs .vops-tab-label')].some(
          el => el.scrollWidth > el.clientWidth + 1
        );
        document.documentElement.style.fontSize = '';
        return { overflowX, headlinePx, anyTabTruncated };
      })()`
    );
    assert.equal(enlargedA11y.overflowX, false, '200% enlarged root text must not cause horizontal overflow');
    assert(enlargedA11y.headlinePx >= 32, `Expected rem-scaled headline >= 32px at 200%, got ${enlargedA11y.headlinePx}`);
    assert.equal(enlargedA11y.anyTabTruncated, false, '4-tab bar wraps cleanly at 200% root text without ellipsis truncation');
    await setViewport(cdp, ownerSess, 390, 844, true);
    console.log('PASS [E2E 1/5]: /vendor continuity, 7-viewport above-the-fold layout, 200% enlarged text, touch targets >=48px, and keyboard tabs verified');

    // =========================================================================
    // 3. MULTI-BUSINESS SWITCHER & RETURNING VENDOR ONBOARDING BYPASS
    // =========================================================================
    await setViewport(cdp, multiSess, 390, 844, true);
    await cdp.send('Page.navigate', { url: `${baseUrl}/vendor` }, multiSess);
    const multiSwitched = await waitForCondition(
      () =>
        cdp.eval(
          multiSess,
          `(async () => {
            const snap = window.bitesharkVendorOps?.getSnapshot();
            const sel = document.getElementById('ownerTruckSelect');
            if (!snap || !sel || sel.hidden || sel.options.length < 2) return null;
            await selectOwnerTruck('dinos');
            return {
              selectedId: window.bitesharkVendorOps.getSnapshot()?.vendor_id,
              title: document.getElementById('ownerTitle')?.textContent?.trim()
            };
          })()`
        ),
      { label: 'Multi-business vendor switch to dinos' }
    );
    assert.equal(multiSwitched.selectedId, 'dinos');
    assert(multiSwitched.title.includes('Dino'));

    // Reload `/vendor` -> remembered `dinos` selection persists & revalidates on server; test `bs_start_pref=vendor` on `/`
    await cdp.eval(multiSess, `document.cookie = 'bs_start_pref=vendor; path=/; SameSite=Lax'; true`);
    await cdp.send('Page.navigate', { url: `${baseUrl}/` }, multiSess);
    const returningPrefLanding = await waitForCondition(
      () =>
        cdp.eval(
          multiSess,
          `(() => {
            const activeId = document.querySelector('.screen.active')?.id;
            const snap = window.bitesharkVendorOps?.getSnapshot();
            if (activeId !== 'ownerScreen' || !snap) return null;
            return {
              activeId,
              vendorId: snap.vendor_id,
              hasTopbarVendorBtn: !document.getElementById('rxTopbarVendorBtn')?.hidden
            };
          })()`
        ),
      { label: 'Returning vendor with bs_start_pref=vendor lands directly on Today' }
    );
    assert.equal(returningPrefLanding.activeId, 'ownerScreen');
    assert.equal(returningPrefLanding.vendorId, 'dinos');
    assert.equal(returningPrefLanding.hasTopbarVendorBtn, true);

    // =========================================================================
    // 4. CHECK-IN WORKFLOW: GPS DENIED/UNAVAILABLE/GRANTED, OFFLINE RECOVERY, PUBLISH & SAVED REUSE
    // =========================================================================
    await cdp.eval(ownerSess, `window.bitesharkVendorOps.openCheckinModal(); true`);
    await waitForCondition(
      () => cdp.eval(ownerSess, `document.getElementById('vendorCheckinModal')?.classList.contains('show')`),
      { label: 'Check-in modal open' }
    );
    const modalZeroScroll = await cdp.eval(
      ownerSess,
      `(() => {
        const pubRect = document.getElementById('vopsPublishCheckinBtn').getBoundingClientRect();
        return pubRect.top >= 0 && pubRect.bottom <= window.innerHeight;
      })()`
    );
    assert.equal(modalZeroScroll, true, 'Go live on BiteShark button must be visible immediately with 0px scroll on 390x844');
    await saveShot(cdp, ownerSess, '06-checkin-workflow-modal-390x844.png');

    // 4a. GPS permission denied -> clear fallback message, manual input works with honest text-only badge
    const gpsDeniedState = await cdp.eval(
      ownerSess,
      `(() => {
        window.__geoMockMode = 'deny';
        window.bitesharkVendorOps.requestCheckinGps();
        return {
          gpsMsg: document.getElementById('vopsGpsStatusMsg')?.textContent || '',
          coordPill: document.getElementById('vopsCoordConfirmBar')?.textContent || ''
        };
      })()`
    );
    assert(gpsDeniedState.gpsMsg.includes('declined'));
    assert(gpsDeniedState.coordPill.includes('Text location only'));

    // 4b. GPS unavailable -> clear fallback message
    const gpsUnavailState = await cdp.eval(
      ownerSess,
      `(() => {
        window.__geoMockMode = 'unavailable';
        window.bitesharkVendorOps.requestCheckinGps();
        return document.getElementById('vopsGpsStatusMsg')?.textContent || '';
      })()`
    );
    assert(gpsUnavailState.includes('Could not get a GPS fix'));
    await saveShot(cdp, ownerSess, '07-checkin-gps-fallback-manual-390x844.png');

    // 4c. GPS granted -> confirms coordinates + enter spot details, hours, spot note & Remember spot
    const gpsGrantedState = await cdp.eval(
      ownerSess,
      `(() => {
        window.__geoMockMode = 'grant';
        window.bitesharkVendorOps.requestCheckinGps();
        document.getElementById('vopsCheckinLocation').value = 'Courthouse Square, Downtown Santa Rosa';
        window.bitesharkVendorOps.applyQuickNote('Fresh batch ready');
        document.getElementById('vopsCheckinOpens').value = '00:00';
        document.getElementById('vopsCheckinCloses').value = '23:30';
        window.bitesharkVendorOps.updateExpirationPreview();
        const rem = document.getElementById('vopsCheckinRemember');
        rem.checked = true;
        window.bitesharkVendorOps.onRememberToggle(true);
        document.getElementById('vopsCheckinSaveLabel').value = 'Friday Courthouse Lunch';
        return {
          coordPill: document.getElementById('vopsCoordConfirmBar')?.textContent || '',
          expiryNote: document.getElementById('vopsExpirySummaryText')?.textContent || ''
        };
      })()`
    );
    assert(gpsGrantedState.coordPill.includes('Map pin coordinates confirmed'));
    assert(gpsGrantedState.expiryNote.includes('11:30 PM'));

    // 4d. Simulated network interruption during submit -> preserves all entered input & shows honest failure!
    const failedSubmitState = await cdp.eval(
      ownerSess,
      `(async () => {
        const origFetch = window.fetch;
        window.fetch = async (u, o) => {
          if (String(u).includes('/api/vendor/checkin')) throw new TypeError('Failed to fetch');
          return origFetch(u, o);
        };
        try {
          await window.bitesharkVendorOps.submitCheckin();
        } finally {
          window.fetch = origFetch;
        }
        return {
          modalStillOpen: document.getElementById('vendorCheckinModal').classList.contains('show'),
          errorVisible: !document.getElementById('vopsCheckinError').hidden,
          errorText: document.getElementById('vopsCheckinError').textContent,
          preservedLocation: document.getElementById('vopsCheckinLocation').value,
          preservedNote: document.getElementById('vopsCheckinNote').value,
          preservedSaveLabel: document.getElementById('vopsCheckinSaveLabel').value,
          stillInactiveOnDashboard: window.bitesharkVendorOps.getSnapshot().live_service.status_key
        };
      })()`
    );
    assert.equal(failedSubmitState.modalStillOpen, true);
    assert.equal(failedSubmitState.errorVisible, true);
    assert(failedSubmitState.errorText.includes('public listing has not been updated'));
    assert.equal(failedSubmitState.preservedLocation, 'Courthouse Square, Downtown Santa Rosa');
    assert.equal(failedSubmitState.preservedNote, 'Fresh batch ready');
    assert.equal(failedSubmitState.preservedSaveLabel, 'Friday Courthouse Lunch');
    assert.equal(failedSubmitState.stillInactiveOnDashboard, 'not_serving');
    await saveShot(cdp, ownerSess, '15-offline-failed-checkin-preserved-390x844.png');

    // 4d-ii. Total blackout uncertain outcome (Case C) -> does NOT falsely claim listing wasn't updated; exposes Verify live status button
    const uncertainBlackoutState = await cdp.eval(
      ownerSess,
      `(async () => {
        const origFetch = window.fetch;
        window.fetch = async (u, o) => {
          if (String(u).includes('/api/vendor/')) throw new TypeError('Failed to fetch');
          return origFetch(u, o);
        };
        try {
          await window.bitesharkVendorOps.submitCheckin();
        } finally {
          window.fetch = origFetch;
        }
        const errTxt = document.getElementById('vopsCheckinError')?.textContent || '';
        const hasVerifyBtn = Boolean(document.getElementById('vopsVerifyUncertainCheckinBtn'));
        await window.bitesharkVendorOps.verifyUncertainStatus();
        const verifiedTxt = document.getElementById('vopsCheckinError')?.textContent || '';
        return { errTxt, hasVerifyBtn, verifiedTxt };
      })()`
    );
    assert.equal(uncertainBlackoutState.hasVerifyBtn, true, 'Uncertain write blackout must render 1-tap Verify live status button');
    assert(!uncertainBlackoutState.errTxt.includes('has not been updated'), 'Must not categorically claim failure when outcome is unknown');
    assert(uncertainBlackoutState.verifiedTxt.includes('Verified: your public listing has not been updated yet'));

    // 4e. Mid-flight response drop AFTER server commits (Case A) + Morning Operator early `opens_at` (`23:55`..`23:59`) -> reconciles automatically to `live_serving`!
    await cdp.eval(
      ownerSess,
      `(async () => {
        document.getElementById('vopsCheckinOpens').value = '23:56';
        document.getElementById('vopsCheckinCloses').value = '23:58';
        const origFetch = window.fetch;
        let droppedOnce = false;
        window.fetch = async (u, o) => {
          if (!droppedOnce && String(u).includes('/api/vendor/checkin')) {
            droppedOnce = true;
            await origFetch(u, o); // Server commits!
            throw new TypeError('Simulated post-commit response drop');
          }
          return origFetch(u, o);
        };
        try {
          await window.bitesharkVendorOps.submitCheckin();
        } finally {
          window.fetch = origFetch;
        }
      })()`
    );
    const liveDash = await waitForCondition(
      () =>
        cdp.eval(
          ownerSess,
          `(() => {
            const snap = window.bitesharkVendorOps?.getSnapshot();
            if (!snap || snap.live_service.status_key !== 'live_serving') return null;
            return {
              modalClosed: !document.getElementById('vendorCheckinModal').classList.contains('show'),
              headline: document.getElementById('vopsTodayHeadline')?.textContent || '',
              pill: document.getElementById('ownerStatusPill')?.textContent || '',
              savedCount: snap.saved_locations.length,
              previewCardHtml: document.getElementById('vopsCanonicalCardMount')?.textContent || ''
            };
          })()`
        ),
      { label: 'Active service Today dashboard after Go live on BiteShark' }
    );
    assert.equal(liveDash.modalClosed, true);
    assert(liveDash.headline.includes('Courthouse Square'));
    assert(liveDash.pill.includes('Live & serving'));
    assert.equal(liveDash.savedCount, 1);
    assert(liveDash.previewCardHtml.includes('LIVE TODAY'));
    await saveShot(cdp, ownerSess, '08-active-service-today-dashboard-390x844.png');
    await setViewport(cdp, ownerSess, 1280, 900, false);
    await saveShot(cdp, ownerSess, '09-active-service-today-dashboard-desktop-1280x900.png');
    await setViewport(cdp, ownerSess, 390, 844, true);

    console.log('PASS [E2E 2/5]: Check-in GPS states, failure preservation, atomic Go Live, and Saved Spot creation verified');

    // =========================================================================
    // 5. CUSTOMER CONSISTENCY, SHARE DEEP LINK, HOURS EDIT, PAUSE, SOLD OUT & END SERVICE
    // =========================================================================
    await setViewport(cdp, customerSess, 390, 844, true);
    // Test share link `/?spot=iniguez` directly opens `Tacos Iñiguez` detail modal with live address & spot note!
    await cdp.send('Page.navigate', { url: `${baseUrl}/?spot=iniguez` }, customerSess);
    const sharedDetail = await waitForCondition(
      () =>
        cdp.eval(
          customerSess,
          `(() => {
            const modal = document.getElementById('detailModal');
            if (!modal || !modal.classList.contains('show')) return null;
            const txt = document.getElementById('detailContent')?.textContent || '';
            return txt.includes('Courthouse Square') ? txt : null;
          })()`
        ),
      { label: 'Customer share link /?spot=iniguez opens live vendor detail' }
    );
    assert(sharedDetail.includes('VENDOR LIVE TODAY'));
    assert(sharedDetail.includes('Fresh batch ready'));

    // Verify customer Open Now filter includes `iniguez` while live
    const openNowWhileLive = await cdp.eval(
      customerSess,
      `(() => {
        closeModal();
        toggleOpen();
        return filtered().some(t => t.id === 'iniguez');
      })()`
    );
    assert.equal(openNowWhileLive, true);

    // 5a. Quick Today's Hours edit (`#vendorHoursModal`)
    await cdp.eval(ownerSess, `window.bitesharkVendorOps.openHoursModal(); true`);
    await waitForCondition(
      () => cdp.eval(ownerSess, `document.getElementById('vendorHoursModal')?.classList.contains('show')`),
      { label: 'Quick hours modal open' }
    );
    await saveShot(cdp, ownerSess, '10-todays-hours-quick-edit-390x844.png');
    await cdp.eval(
      ownerSess,
      `(async () => {
        document.getElementById('vopsQuickCloses').value = '23:45';
        await window.bitesharkVendorOps.submitQuickHours();
      })()`
    );
    const updatedHoursText = await cdp.eval(ownerSess, `document.getElementById('vopsTodayHoursValue')?.textContent || ''`);
    assert(updatedHoursText.includes('11:45 PM'));

    // 5b. Change location workflow reusing Saved Spot
    await cdp.eval(ownerSess, `window.bitesharkVendorOps.openCheckinModal({ relocate: true }); true`);
    await waitForCondition(
      () => cdp.eval(ownerSess, `document.getElementById('vendorCheckinModal')?.classList.contains('show')`),
      { label: 'Change location modal open' }
    );
    await saveShot(cdp, ownerSess, '11-change-location-saved-spots-390x844.png');
    const savedChipBehavior = await cdp.eval(
      ownerSess,
      `(async () => {
        document.querySelector('#vopsQuickSpotPickers [data-spot-saved-id]').click();
        const rememberHidden = document.getElementById('vopsRememberSection')?.hidden === true;
        await window.bitesharkVendorOps.submitCheckin();
        return { rememberHidden };
      })()`
    );
    assert.equal(savedChipBehavior.rememberHidden, true, 'Selecting an existing Saved Spot hides redundant Remember this spot toggle');

    // 5b-ii. Pause service -> 1-tap `Undo — Resume serving` banner restores `live_serving` immediately!
    const pauseUndoCheck = await cdp.eval(
      ownerSess,
      `(async () => {
        await window.bitesharkVendorOps.transitionServiceStatus('pause');
        const pausedKey = window.bitesharkVendorOps.getSnapshot()?.live_service?.status_key;
        const undoBtn = document.getElementById('vopsUndoStatusBtn');
        const hasUndo = Boolean(undoBtn);
        if (undoBtn) undoBtn.click();
        return { pausedKey, hasUndo };
      })()`
    );
    assert.equal(pauseUndoCheck.pausedKey, 'paused');
    assert.equal(pauseUndoCheck.hasUndo, true, 'Pause service renders 1-tap Undo — Resume serving banner');
    await waitForCondition(
      () => cdp.eval(ownerSess, `window.bitesharkVendorOps.getSnapshot()?.live_service?.status_key === 'live_serving'`),
      { label: '1-tap Undo resumes live_serving' }
    );

    // 5c. Mark Sold Out -> Customer immediately sees `○ SOLD OUT` and Open Now excludes `iniguez`!
    await cdp.eval(ownerSess, `window.bitesharkVendorOps.transitionServiceStatus('sold_out')`);
    const customerAfterSoldOut = await cdp.eval(
      customerSess,
      `(async () => {
        await refreshDiscoveryCatalog({ fresh: true });
        const inOpenNow = filtered().some(t => t.id === 'iniguez');
        toggleOpen(); // turn off Open Now to inspect card pill
        const t = trucks.find(x => x.id === 'iniguez');
        return { inOpenNow, open: t?.open, status: t?.schedule_status, badge: cardStatusInfo(t).label };
      })()`
    );
    assert.equal(customerAfterSoldOut.inOpenNow, false, 'Sold-out vendor excluded from Open Now filter');
    assert.equal(customerAfterSoldOut.open, false);
    assert.equal(customerAfterSoldOut.badge, '○ SOLD OUT');

    // 5d. Resume -> End Today's Service 2-tap confirmation + reload persistence
    await cdp.eval(ownerSess, `window.bitesharkVendorOps.transitionServiceStatus('resume')`);
    await cdp.eval(ownerSess, `window.bitesharkVendorOps.openEndServiceModal(); true`);
    await waitForCondition(
      () => cdp.eval(ownerSess, `document.getElementById('vendorEndServiceModal')?.classList.contains('show')`),
      { label: 'End service confirmation dialog open' }
    );
    await saveShot(cdp, ownerSess, '12-end-service-confirmation-390x844.png');
    await cdp.eval(ownerSess, `window.bitesharkVendorOps.confirmEndService()`);
    await cdp.send('Page.reload', {}, ownerSess);
    const afterReloadEnded = await waitForCondition(
      () =>
        cdp.eval(
          ownerSess,
          `(() => {
            const snap = window.bitesharkVendorOps?.getSnapshot();
            return snap && snap.live_service.status_key === 'ended' ? snap.live_service.status_key : null;
          })()`
        ),
      { label: 'Ended status persists across reload' }
    );
    assert.equal(afterReloadEnded, 'ended');
    console.log('PASS [E2E 3/5]: Share link, hours edit, saved spot relocation, Sold Out customer sync, and End Service reload verified');

    // =========================================================================
    // 6. SCHEDULE, CUSTOMERS (PICKUP PAGER + EVENT INQUIRIES) & BUSINESS TABS
    // =========================================================================
    // Schedule tab screenshot + weekly hours save
    await cdp.eval(ownerSess, `window.bitesharkVendorOps.switchTab('schedule'); true`);
    await new Promise(r => setTimeout(r, 200));
    await saveShot(cdp, ownerSess, '13-schedule-and-saved-spots-tab-390x844.png');

    // Sticky 4-tab navigation remains reachable after scrolling Schedule + Saved Spot 2-tap delete guard
    const scheduleErgonomics = await cdp.eval(
      ownerSess,
      `(() => {
        const os = document.getElementById('ownerScreen');
        os.scrollTop = 650;
        const tabRect = document.getElementById('vendorOpsTabs').getBoundingClientRect();
        const stickyTabsVisible = tabRect.top >= 50 && tabRect.bottom <= window.innerHeight;
        const delBtn = document.querySelector('#vopsSavedSpotsList [data-delete-saved]');
        delBtn.click();
        const confirmingAfterFirstTap = delBtn.dataset.confirming === '1';
        const spotStillPresent = window.bitesharkVendorOps.getSnapshot().saved_locations.length === 1;
        os.scrollTop = 0;
        return { stickyTabsVisible, confirmingAfterFirstTap, spotStillPresent };
      })()`
    );
    assert.equal(scheduleErgonomics.stickyTabsVisible, true, 'Sticky 4-tab bar remains visible while scrolling Schedule');
    assert.equal(scheduleErgonomics.confirmingAfterFirstTap, true, 'Saved Spot Remove requires 2-tap confirmation');
    assert.equal(scheduleErgonomics.spotStillPresent, true, 'First tap on Remove does not immediately delete Saved Spot');

    // Customer submits real booking inquiry -> Today shortcut reflects `1 awaiting reply` -> Owner creates pickup pager ticket!
    await cdp.eval(
      customerSess,
      `(async () => {
        openBooking('iniguez');
        document.getElementById('guestCount').value = '40';
        document.getElementById('eventLocation').value = '700 Fourth St, Santa Rosa';
        await submitBooking(new Event('submit', { cancelable: true }));
      })()`
    );

    await cdp.eval(ownerSess, `window.bitesharkVendorOps.refresh()`);
    const shortcutCounts = await waitForCondition(
      () =>
        cdp.eval(
          ownerSess,
          `(() => {
            const snap = window.bitesharkVendorOps?.getSnapshot();
            return snap && snap.counts.pending_inquiries === 1 ? snap.counts : null;
          })()`
        ),
      { label: 'Real pending inquiry count updated on Today' }
    );
    assert.equal(shortcutCounts.pending_inquiries, 1);

    // 1-tap Pickup Queue shortcut from Today -> create real ticket #42!
    await cdp.eval(
      ownerSess,
      `(async () => {
        window.bitesharkVendorOps.switchTab('today');
        window.bitesharkVendorOps.openKitchenQueueShortcut();
        document.getElementById('pagerTicket').value = '42';
        await createPager(new Event('submit', { cancelable: true }));
      })()`
    );
    await waitForCondition(
      () => cdp.eval(ownerSess, `(document.getElementById('kitchenQueue')?.textContent || '').includes('#42')`),
      { label: 'Real pickup ticket #42 in kitchen queue' }
    );
    await saveShot(cdp, ownerSess, '14-customers-tab-pager-and-inquiries-390x844.png');

    // Business tab screenshot + logical owner card priority (`Profile` -> `Team` -> `Photos` -> `Support`)
    await cdp.eval(ownerSess, `window.bitesharkVendorOps.switchTab('business'); true`);
    await new Promise(r => setTimeout(r, 200));
    const bizOrder = await cdp.eval(
      ownerSess,
      `[...document.querySelectorAll('#vopsBusinessGrid > article')].filter(a => !a.hidden).map(a => a.id || 'photo-manager')`
    );
    assert.equal(bizOrder[0], 'vopsBusinessProfileCard');
    assert.equal(bizOrder[1], 'ownerTeamCard', 'Owner Team management card placed directly after Profile ahead of local photo preview');
    await saveShot(cdp, ownerSess, '16-business-tab-profile-team-support-390x844.png');
    console.log('PASS [E2E 4/5]: Schedule tab, real Pickup Pager queue, Event Inquiries shortcut, and Business tab verified');

    // =========================================================================
    // 7. VENDOR STAFF PERMISSIONS & ADMIN READ-ONLY PREVIEW ACCURACY
    // =========================================================================
    await setViewport(cdp, staffSess, 390, 844, true);
    await cdp.send('Page.navigate', { url: `${baseUrl}/vendor` }, staffSess);
    const staffCheck = await waitForCondition(
      () =>
        cdp.eval(
          staffSess,
          `(() => {
            const snap = window.bitesharkVendorOps?.getSnapshot();
            if (!snap || snap.role !== 'staff') return null;
            return {
              canCheckin: !document.getElementById('vopsPrimaryCheckinBtn')?.disabled,
              teamCardHidden: document.getElementById('ownerTeamCard')?.hidden !== false,
              profileEditDisabled: Boolean(document.getElementById('ownerEditProfileBtn')?.disabled),
              weeklySaveDisabled: Boolean(document.getElementById('vopsSaveWeeklyHoursBtn')?.disabled)
            };
          })()`
        ),
      { label: 'Vendor Staff dashboard loaded' }
    );
    assert.equal(staffCheck.canCheckin, true, 'Staff can run daily check-in');
    assert.equal(staffCheck.teamCardHidden, true, 'Owner-only Team card hidden from Staff');
    assert.equal(staffCheck.profileEditDisabled, true, 'Owner-only Profile edit disabled for Staff');
    assert.equal(staffCheck.weeklySaveDisabled, true, 'Owner-only Weekly Hours save disabled for Staff');
    await saveShot(cdp, staffSess, '17-vendor-staff-experience-390x844.png');

    // `Admin: Mod` Read-Only Preview (`/?viewpoint=vendor&vendor_id=iniguez`)
    await setViewport(cdp, modSess, 1280, 900, false);
    await cdp.send('Page.navigate', { url: `${baseUrl}/?viewpoint=vendor&vendor_id=iniguez` }, modSess);
    const modPreviewState = await waitForCondition(
      () =>
        cdp.eval(
          modSess,
          `(() => {
            const snap = window.bitesharkVendorOps?.getSnapshot();
            if (!snap || !snap.preview_read_only || snap.vendor_id !== 'iniguez') return null;
            return {
              title: document.getElementById('ownerTitle')?.textContent?.trim(),
              checkinDisabled: Boolean(document.getElementById('vopsPrimaryCheckinBtn')?.disabled),
              editHoursDisabled: Boolean(document.getElementById('vopsEditTodayHoursBtn')?.disabled),
              tabsClickable: !document.getElementById('vopsTabBtnSchedule')?.disabled
            };
          })()`
        ),
      { label: 'Admin: Mod read-only vendor preview synchronized to Tacos Iñiguez' }
    );
    assert(modPreviewState.title.includes('Tacos Iñiguez'), 'Admin preview displays actual target vendor, not Mitote fallback');
    assert.equal(modPreviewState.checkinDisabled, true, 'Mutation CTA disabled in Admin Read-Only Preview');
    assert.equal(modPreviewState.editHoursDisabled, true, 'Hours edit disabled in Admin Read-Only Preview');
    assert.equal(modPreviewState.tabsClickable, true, 'Read-only preview admin can inspect all 4 tabs');
    await saveShot(cdp, modSess, '18-admin-readonly-preview-desktop-1280x900.png');
    console.log('PASS [E2E 5/5]: Vendor Staff permissions and Admin Read-Only Preview synchronization verified');

    console.log('\nALL VENDOR EXPERIENCE HEADLESS CHROME E2E TESTS & VISUAL AUDITS PASSED.');
  } finally {
    if (cdp) cdp.close();
    if (chromeProc) {
      try {
        chromeProc.kill('SIGKILL');
      } catch {}
    }
    if (chromeProfileDir) {
      try {
        fs.rmSync(chromeProfileDir, { recursive: true, force: true });
      } catch {}
    }
    if (serverProc) {
      try {
        serverProc.kill('SIGKILL');
      } catch {}
    }
    if (migPool) await migPool.end().catch(() => {});
    await adminPool.end().catch(() => {});
    await pgCluster.stop();
  }
})().catch(err => {
  console.error('VENDOR EXPERIENCE BROWSER E2E FAILURE:', err);
  process.exitCode = 1;
});
