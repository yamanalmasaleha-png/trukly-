// Real-PostgreSQL + Standalone HTTP Integration Suite for BiteShark Vendor Experience Redesign
// (`tests/vendor-experience.integration.cjs`)
//
// Verifies against a real disposable PostgreSQL cluster + `NOBYPASSRLS` runtime role + `server/index.js`:
//   1. `/vendor` route redirects unauthenticated callers to `/login.html?next=%2Fvendor` (preserving
//      allowlisted `?checkin=1&tab=...`), serves `no-store` HTML when authenticated, and `/robots.txt`
//      includes `Disallow: /vendor`.
//   2. RBAC & cross-vendor isolation across Anonymous, Customer, Vendor Owner, Vendor Staff,
//      Cross-Vendor Owner, `Admin: Mod` (read-only preview), and `Admin: Top` (preview vs audited AoB).
//   3. Direct PostgreSQL `FORCE ROW LEVEL SECURITY` enforcement on `public.vendor_saved_locations`
//      under the `NOBYPASSRLS` runtime role.
//   4. Atomic check-in (`POST /api/vendor/checkin`), coordinate validation, self-elevation blocks,
//      shift-aligned Pacific expiration, saved-location creation/reuse, and immediate customer discovery parity.
//   5. Daily service lifecycle transitions (`pause`, `sold_out`, `resume`, `update_hours`, `end_service`)
//      and decoupling of walk-up closure from private-event catering availability (`/api/trucks/availability`
//      and `/api/bookings/create`).
//   6. Regular Weekly Hours (`POST /api/vendor/weekly-hours`) discovery precedence.

const fs = require('node:fs');
const path = require('node:path');
const net = require('node:net');
const os = require('node:os');
const http = require('node:http');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const { spawn, execFileSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');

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
  const tmpBase = fs.mkdtempSync(path.join(os.tmpdir(), 'bs-vops-int-pg-'));
  const dataDir = path.join(tmpBase, 'data');
  const pwFile = path.join(tmpBase, 'pw.txt');
  const logFile = path.join(tmpBase, 'postgres.log');
  const password = 'bs_vops_pw_' + crypto.randomBytes(6).toString('hex');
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

function httpRequest(baseUrl, method, relPath, { body = undefined, cookie = '', headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const u = new URL(relPath, baseUrl);
    const payload = body !== undefined ? JSON.stringify(body) : null;
    const reqHeaders = {
      Origin: baseUrl,
      ...(cookie ? { Cookie: cookie } : {}),
      ...(payload !== null
        ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
        : {}),
      ...headers
    };
    const req = http.request(
      {
        method,
        hostname: u.hostname,
        port: u.port,
        path: u.pathname + u.search,
        headers: reqHeaders
      },
      res => {
        let raw = '';
        res.on('data', chunk => (raw += chunk));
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
    if (payload !== null) req.write(payload);
    req.end();
  });
}

async function waitForServer(baseUrl) {
  const deadline = Date.now() + 15000;
  while (Date.now() < deadline) {
    try {
      const r = await httpRequest(baseUrl, 'GET', '/api/trucks?summary=1');
      if (r.status === 200 && r.json?.total === 59) return;
    } catch {}
    await new Promise(r => setTimeout(r, 120));
  }
  throw new Error('Server failed to become ready');
}

async function createOtpAuthenticatedActor(baseUrl, mailboxSecret, email) {
  const start = await httpRequest(baseUrl, 'POST', '/api/auth/start', {
    headers: { 'X-BiteShark-Client': 'web-auth-v1' },
    body: {
      email,
      mode: 'signup',
      dob_month: '06',
      dob_day: '15',
      dob_year: '1990'
    }
  });
  assert.equal(start.status, 200, `OTP start failed for ${email}: ${start.raw}`);

  const mb = await httpRequest(baseUrl, 'POST', '/api/auth/staging-mailbox', {
    headers: { 'X-Staging-Mailbox-Secret': mailboxSecret },
    body: { email }
  });
  assert.equal(mb.status, 200, `Staging mailbox failed for ${email}: ${mb.raw}`);
  assert(mb.json?.code, 'Expected 6-digit OTP code');

  const verify = await httpRequest(baseUrl, 'POST', '/api/auth/verify', {
    headers: { 'X-BiteShark-Client': 'web-auth-v1' },
    body: {
      email,
      code: mb.json.code,
      mode: 'signup',
      dob_month: '06',
      dob_day: '15',
      dob_year: '1990'
    }
  });
  assert.equal(verify.status, 200, `OTP verify failed for ${email}: ${verify.raw}`);
  const setCookies = verify.headers['set-cookie'] || [];
  const cookiePair = setCookies.map(c => c.split(';')[0]).find(c => c.includes('truckly_session='));
  assert(cookiePair, 'Expected session cookie');
  return { user: verify.json.user, cookie: cookiePair };
}

function futurePacificDate(pacificToday, daysAhead) {
  const [y, m, d] = pacificToday.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + daysAhead));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(dt.getUTCDate()).padStart(2, '0')}`;
}

(async () => {
  const pgCluster = await createPostgresCluster();
  const suffix = crypto.randomBytes(4).toString('hex');
  const migratorRole = `vops_mig_${suffix}`;
  const migratorPass = `mig_${suffix}`;
  const appRole = `vops_app_${suffix}`;
  const appPass = `app_${suffix}`;
  const dbName = `vops_db_${suffix}`;

  const adminPool = new Pool({ connectionString: pgCluster.adminUrl, max: 4 });
  let migPool = null;
  let appRuntimePool = null;
  let serverProc = null;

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
    appRuntimePool = new Pool({ connectionString: appDbUrl, max: 4 });

    const port = await getFreePort();
    const baseUrl = `http://127.0.0.1:${port}`;
    const mailboxSecret = 'vops_mbx_' + crypto.randomBytes(12).toString('hex');

    serverProc = spawn(process.execPath, [path.join(ROOT, 'server', 'index.js')], {
      cwd: ROOT,
      env: {
        ...process.env,
        HOST: '127.0.0.1',
        PORT: String(port),
        DATABASE_URL: appDbUrl,
        BITESHARK_ENV: 'staging',
        BITESHARK_RELEASE_SHA: 'vops-integration-sha',
        BITESHARK_AUTH_SECRET: crypto.randomBytes(32).toString('hex'),
        BITESHARK_AUTH_DELIVERY_MODE: 'staging_mailbox',
        BITESHARK_STAGING_MAILBOX_SECRET: mailboxSecret,
        BITESHARK_STAGING_ALLOWED_EMAIL_DOMAINS: 'staging.truckly.invalid',
        BITESHARK_PUSH_PROVIDER_MODE: 'disabled'
      },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true
    });

    await waitForServer(baseUrl);

    // 1. Verify `/vendor` route & `/robots.txt`
    const robotsRes = await httpRequest(baseUrl, 'GET', '/robots.txt');
    assert.equal(robotsRes.status, 200);
    assert(robotsRes.raw.includes('Disallow: /vendor'), '/robots.txt must disallow /vendor');

    const anonVendorRes = await httpRequest(baseUrl, 'GET', '/vendor?checkin=1&evil=1');
    assert.equal(anonVendorRes.status, 302);
    assert.equal(anonVendorRes.headers.location, '/login.html?next=%2Fvendor%3Fcheckin%3D1');
    assert(String(anonVendorRes.headers['cache-control']).includes('no-store'));

    // Provision 6 distinct actors
    const customer = await createOtpAuthenticatedActor(baseUrl, mailboxSecret, 'cust@staging.truckly.invalid');
    const ownerA = await createOtpAuthenticatedActor(baseUrl, mailboxSecret, 'owner-a@staging.truckly.invalid');
    const staffA = await createOtpAuthenticatedActor(baseUrl, mailboxSecret, 'staff-a@staging.truckly.invalid');
    const ownerB = await createOtpAuthenticatedActor(baseUrl, mailboxSecret, 'owner-b@staging.truckly.invalid');
    const modAdmin = await createOtpAuthenticatedActor(baseUrl, mailboxSecret, 'mod@staging.truckly.invalid');
    const topAdmin = await createOtpAuthenticatedActor(baseUrl, mailboxSecret, 'top@staging.truckly.invalid');

    await migPool.query(
      `INSERT INTO vendor_memberships (vendor_id, user_id, role, granted_by) VALUES
       ('iniguez', $1, 'owner', 'test_seed'),
       ('iniguez', $2, 'staff', 'test_seed'),
       ('dinos', $3, 'owner', 'test_seed')`,
      [ownerA.user.id, staffA.user.id, ownerB.user.id]
    );
    await migPool.query(
      `INSERT INTO platform_roles (user_id, role, granted_by) VALUES
       ($1, 'moderator', 'test_seed'),
       ($2, 'top', 'test_seed')`,
      [modAdmin.user.id, topAdmin.user.id]
    );

    const authVendorHtml = await httpRequest(baseUrl, 'GET', '/vendor', { cookie: ownerA.cookie });
    assert.equal(authVendorHtml.status, 200);
    assert(String(authVendorHtml.headers['content-type']).includes('text/html'));
    assert(String(authVendorHtml.headers['x-robots-tag']).includes('noindex'));
    assert(authVendorHtml.raw.includes('id="vendorOpsTabs"'));
    console.log('PASS [1/6]: /vendor auth redirect, query-param sanitization, no-store headers, and /robots.txt verified');

    // 2. RBAC & Admin Read-Only Preview vs Top Admin Act-on-Behalf
    const anonOps = await httpRequest(baseUrl, 'GET', '/api/vendor/operations?vendor_id=iniguez');
    assert.equal(anonOps.status, 401);

    const custOps = await httpRequest(baseUrl, 'GET', '/api/vendor/operations', { cookie: customer.cookie });
    assert.equal(custOps.status, 403);
    assert.equal(custOps.json.code, 'NO_VENDOR_MEMBERSHIP');

    const crossRead = await httpRequest(baseUrl, 'GET', '/api/vendor/operations?vendor_id=iniguez', { cookie: ownerB.cookie });
    assert.equal(crossRead.status, 403);
    const crossWrite = await httpRequest(baseUrl, 'POST', '/api/vendor/checkin', {
      cookie: ownerB.cookie,
      body: { vendor_id: 'iniguez', location: 'Unauthorized takeover' }
    });
    assert.equal(crossWrite.status, 403);

    // Admin: Mod read-only preview succeeds on GET, strictly blocked on every POST
    const modRead = await httpRequest(baseUrl, 'GET', '/api/vendor/operations?vendor_id=iniguez', { cookie: modAdmin.cookie });
    assert.equal(modRead.status, 200);
    assert.equal(modRead.json.vendor_id, 'iniguez');
    assert.equal(modRead.json.preview_read_only, true);
    assert.equal(modRead.json.can_mutate, false);

    for (const [ep, payload] of [
      ['/api/vendor/checkin', { vendor_id: 'iniguez', location: 'Mod bypass attempt' }],
      ['/api/vendor/service-status', { vendor_id: 'iniguez', action: 'pause' }],
      ['/api/vendor/saved-locations', { vendor_id: 'iniguez', label: 'Mod spot', location_text: '123 Main' }],
      ['/api/vendor/weekly-hours', { vendor_id: 'iniguez', days: { Mon: { enabled: true, opens: '11:00', closes: '18:00' } } }]
    ]) {
      const modMut = await httpRequest(baseUrl, 'POST', ep, {
        cookie: modAdmin.cookie,
        headers: {
          'X-BiteShark-Act-On-Behalf': 'iniguez',
          'X-BiteShark-Support-Reason': 'Mod trying to forge Top AoB headers'
        },
        body: payload
      });
      assert.equal(modMut.status, 403, `Admin: Mod must be blocked 403 on ${ep}`);
    }

    // Admin: Top without AoB headers is read-only; with valid AoB headers succeeds & writes audit log
    const topNoAob = await httpRequest(baseUrl, 'POST', '/api/vendor/saved-locations', {
      cookie: topAdmin.cookie,
      body: { vendor_id: 'iniguez', label: 'Top without AoB', location_text: '4th St, Santa Rosa' }
    });
    assert.equal(topNoAob.status, 403);
    assert.equal(topNoAob.json.code, 'ACT_ON_BEHALF_REQUIRED');

    const topWithAob = await httpRequest(baseUrl, 'POST', '/api/vendor/saved-locations', {
      cookie: topAdmin.cookie,
      headers: {
        'X-BiteShark-Act-On-Behalf': 'iniguez',
        'X-BiteShark-Support-Reason': 'Vendor support ticket #101 assisted setup'
      },
      body: {
        vendor_id: 'iniguez',
        label: 'Courthouse Square Lunch',
        location_text: 'Courthouse Square, Downtown Santa Rosa',
        lat: 38.4404,
        lng: -122.7141,
        usual_opens_at: '11:00',
        usual_closes_at: '15:00'
      }
    });
    assert.equal(topWithAob.status, 200);
    assert.equal(topWithAob.json.saved_locations.length, 1);
    const seededSpotId = topWithAob.json.saved_locations[0].id;
    console.log('PASS [2/6]: 6-role RBAC, cross-vendor isolation, Mod read-only preview lock, and Top AoB verified');

    // 3. Direct PostgreSQL `FORCE ROW LEVEL SECURITY` verification on `vendor_saved_locations`
    const rlsClient = await appRuntimePool.connect();
    try {
      await rlsClient.query('BEGIN');
      const noGuc = await rlsClient.query('SELECT * FROM public.vendor_saved_locations');
      assert.equal(noGuc.rows.length, 0, 'FORCE RLS must hide all saved locations when app.vendor_id is unset');

      await rlsClient.query("SELECT set_config('app.vendor_id', 'dinos', true)");
      const wrongVendor = await rlsClient.query('SELECT * FROM public.vendor_saved_locations');
      assert.equal(wrongVendor.rows.length, 0, 'FORCE RLS must isolate saved locations across vendors');

      await assert.rejects(
        () =>
          rlsClient.query(
            `INSERT INTO public.vendor_saved_locations (vendor_id, label, location_text, created_by)
             VALUES ('iniguez', 'Cross-tenant write', 'Santa Rosa', 'attacker')`
          ),
        /row-level security policy/,
        'FORCE RLS WITH CHECK must reject cross-tenant INSERT'
      );
      await rlsClient.query('ROLLBACK');
    } finally {
      rlsClient.release();
    }
    console.log('PASS [3/6]: PostgreSQL FORCE ROW LEVEL SECURITY on vendor_saved_locations verified');

    // 4. Atomic Check-In, Validation, Self-Elevation Guard & Customer Discovery Parity
    const selfElev = await httpRequest(baseUrl, 'POST', '/api/vendor/checkin', {
      cookie: ownerA.cookie,
      body: { vendor_id: 'iniguez', location: 'Santa Rosa', verified: true }
    });
    assert.equal(selfElev.status, 403);

    const zeroCoords = await httpRequest(baseUrl, 'POST', '/api/vendor/checkin', {
      cookie: ownerA.cookie,
      body: { vendor_id: 'iniguez', location: 'Santa Rosa', lat: 0, lng: 0 }
    });
    assert.equal(zeroCoords.status, 400);

    const partialCoords = await httpRequest(baseUrl, 'POST', '/api/vendor/checkin', {
      cookie: ownerA.cookie,
      body: { vendor_id: 'iniguez', location: 'Santa Rosa', lat: 38.44 }
    });
    assert.equal(partialCoords.status, 400);

    // Staff checks in with `remember_location: true` + all-day hours (`00:00`–`23:59`)
    const checkinRes = await httpRequest(baseUrl, 'POST', '/api/vendor/checkin', {
      cookie: staffA.cookie,
      body: {
        vendor_id: 'iniguez',
        location: '6770 McKinley St, The Barlow, Sebastopol',
        location_note: 'Fresh birria tacos & consomé ready by the patio',
        lat: 38.4036,
        lng: -122.8208,
        mode: 'serving_now',
        opens_at: '00:00',
        closes_at: '23:59',
        remember_location: true,
        saved_location_label: 'Friday Barlow Patio'
      }
    });
    assert.equal(checkinRes.status, 200, `Check-in failed: ${checkinRes.raw}`);
    assert.equal(checkinRes.json.live_service.status_key, 'live_serving');
    assert.equal(checkinRes.json.live_service.is_publicly_open, true);
    assert.equal(checkinRes.json.live_service.coordinates_confirmed, true);
    assert.equal(checkinRes.json.saved_locations.length, 2);

    // Public customer endpoints immediately agree!
    const pubDetail = await httpRequest(baseUrl, 'GET', '/api/trucks/iniguez?fresh=1');
    assert.equal(pubDetail.status, 200);
    assert.equal(pubDetail.json.open, true);
    assert.equal(pubDetail.json.is_confirmed_service, true);
    assert.equal(pubDetail.json.location, '6770 McKinley St, The Barlow, Sebastopol');
    assert.equal(pubDetail.json.location_note, 'Fresh birria tacos & consomé ready by the patio');
    assert.equal(pubDetail.json.lat, 38.4036);
    assert.equal(pubDetail.json.verified, false, 'verified badge never self-elevates');

    const schedToday = await httpRequest(baseUrl, 'GET', `/api/schedule/today?date=${checkinRes.json.pacific_today}`);
    assert.equal(schedToday.status, 200);
    assert(schedToday.json.events.some(ev => ev.truck_id === 'iniguez' && ev.location.includes('The Barlow')));
    console.log('PASS [4/6]: Atomic check-in, saved spot memory, and immediate customer discovery parity verified');

    // 5. Daily Lifecycle Transitions (`pause`, `sold_out`, `resume`, `end_service`) & Catering Decoupling
    const pacificToday = checkinRes.json.pacific_today;
    const futureDate1 = futurePacificDate(pacificToday, 4);
    const futureDate2 = futurePacificDate(pacificToday, 5);

    const paused = await httpRequest(baseUrl, 'POST', '/api/vendor/service-status', {
      cookie: staffA.cookie,
      body: { vendor_id: 'iniguez', action: 'pause' }
    });
    assert.equal(paused.status, 200);
    assert.equal(paused.json.live_service.status_key, 'paused');
    const pubPaused = await httpRequest(baseUrl, 'GET', '/api/trucks/iniguez?fresh=1');
    assert.equal(pubPaused.json.open, false);
    assert.equal(pubPaused.json.schedule_status, 'owner_paused_today');

    const resumed = await httpRequest(baseUrl, 'POST', '/api/vendor/service-status', {
      cookie: staffA.cookie,
      body: { vendor_id: 'iniguez', action: 'resume' }
    });
    assert.equal(resumed.status, 200);
    assert.equal(resumed.json.live_service.status_key, 'live_serving');

    const soldOut = await httpRequest(baseUrl, 'POST', '/api/vendor/service-status', {
      cookie: staffA.cookie,
      body: { vendor_id: 'iniguez', action: 'sold_out' }
    });
    assert.equal(soldOut.status, 200);
    assert.equal(soldOut.json.live_service.status_key, 'sold_out');
    const pubSoldOut = await httpRequest(baseUrl, 'GET', '/api/trucks/iniguez?fresh=1');
    assert.equal(pubSoldOut.json.open, false);
    assert.equal(pubSoldOut.json.schedule_status, 'sold_out_today');

    const ended = await httpRequest(baseUrl, 'POST', '/api/vendor/service-status', {
      cookie: ownerA.cookie,
      body: { vendor_id: 'iniguez', action: 'end_service' }
    });
    assert.equal(ended.status, 200);
    assert.equal(ended.json.live_service.status_key, 'ended');
    assert.equal(ended.json.saved_locations.length, 2, 'ending service preserves saved spots');
    const pubEnded = await httpRequest(baseUrl, 'GET', '/api/trucks/iniguez?fresh=1');
    assert.equal(pubEnded.json.open, false);
    assert.equal(pubEnded.json.schedule_status, 'ended_today');
    assert.equal(pubEnded.json.accepting_bookings, true, 'ending walk-up service keeps private event bookings open');

    // Decoupled schedule test A: Walk-up closed on futureDate1, STILL open for private event catering!
    const walkupClosedOnly = await httpRequest(baseUrl, 'POST', '/api/owner/schedule', {
      cookie: ownerA.cookie,
      body: {
        truck_id: 'iniguez',
        service_date: futureDate1,
        status: 'unavailable',
        catering_unavailable: false
      }
    });
    assert.equal(walkupClosedOnly.status, 200);
    const availDate1 = await httpRequest(baseUrl, 'GET', `/api/trucks/availability?truck_id=iniguez&date=${futureDate1}`);
    assert.equal(availDate1.status, 200);
    assert.equal(availDate1.json.requestable, true, 'walk-up closure with catering_unavailable=false leaves catering requestable');

    const bookingDate1 = await httpRequest(baseUrl, 'POST', '/api/bookings/create', {
      cookie: customer.cookie,
      body: {
        truck_id: 'iniguez',
        package_id: 'dropin',
        event_type: 'Office lunch',
        event_date: futureDate1,
        guest_count: 35,
        location: '500 Fourth St, Santa Rosa'
      }
    });
    assert.equal(bookingDate1.status, 201, `Expected booking 201 on catering-open date: ${bookingDate1.raw}`);

    // Decoupled schedule test B: Walk-up scheduled open on futureDate2, BLOCKED for private event catering!
    const cateringBlockedOnly = await httpRequest(baseUrl, 'POST', '/api/owner/schedule', {
      cookie: ownerA.cookie,
      body: {
        truck_id: 'iniguez',
        service_date: futureDate2,
        opens_at: '11:00',
        closes_at: '19:00',
        location: 'Courthouse Square',
        status: 'scheduled',
        catering_unavailable: true
      }
    });
    assert.equal(cateringBlockedOnly.status, 200);
    const availDate2 = await httpRequest(baseUrl, 'GET', `/api/trucks/availability?truck_id=iniguez&date=${futureDate2}`);
    assert.equal(availDate2.json.requestable, false);
    assert.equal(availDate2.json.reason, 'date_unavailable');

    const bookingDate2 = await httpRequest(baseUrl, 'POST', '/api/bookings/create', {
      cookie: customer.cookie,
      body: {
        truck_id: 'iniguez',
        package_id: 'dropin',
        event_type: 'Birthday party',
        event_date: futureDate2,
        guest_count: 30,
        location: 'Santa Rosa'
      }
    });
    assert.equal(bookingDate2.status, 409);
    console.log('PASS [5/6]: Daily service lifecycle transitions and walk-up vs private-event decoupling verified');

    // 6. Regular Weekly Hours (`owner` only; `staff` rejected 403)
    const staffWeekly = await httpRequest(baseUrl, 'POST', '/api/vendor/weekly-hours', {
      cookie: staffA.cookie,
      body: {
        vendor_id: 'iniguez',
        days: { Mon: { enabled: true, opens: '11:00', closes: '19:00' } }
      }
    });
    assert.equal(staffWeekly.status, 403, 'Staff cannot modify permanent regular weekly hours');

    const allWeekOpen = {};
    for (const d of ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']) {
      allWeekOpen[d] = { enabled: true, opens: '00:00', closes: '23:59' };
    }
    const ownerWeekly = await httpRequest(baseUrl, 'POST', '/api/vendor/weekly-hours', {
      cookie: ownerB.cookie,
      body: { vendor_id: 'dinos', days: allWeekOpen }
    });
    assert.equal(ownerWeekly.status, 200);
    assert.equal(ownerWeekly.json.regular_weekly_hours.configured, true);

    const dinosPub = await httpRequest(baseUrl, 'GET', '/api/trucks/dinos?fresh=1');
    assert.equal(dinosPub.status, 200);
    assert.equal(dinosPub.json.open, true);
    assert.equal(dinosPub.json.schedule_source, 'vendor_weekly_hours');
    assert.equal(dinosPub.json.is_confirmed_service, false, 'regular weekly hours are not marked live GPS check-in');
    console.log('PASS [6/6]: Regular weekly hours persistence, owner-only RBAC, and discovery precedence verified');

    // Unused seededSpotId reference check via delete
    const delSpot = await httpRequest(baseUrl, 'POST', '/api/vendor/saved-locations/delete', {
      cookie: ownerA.cookie,
      body: { vendor_id: 'iniguez', id: seededSpotId }
    });
    assert.equal(delSpot.status, 200);
    assert.equal(delSpot.json.saved_locations.length, 1);

    // 7. P-P1 Usability Refinements: Morning Operator `Serving now` Early Snap & 1-Tap `start_service`
    const earlyCheckin = await httpRequest(baseUrl, 'POST', '/api/vendor/checkin', {
      cookie: ownerA.cookie,
      body: {
        vendor_id: 'iniguez',
        location: 'Courthouse Square, Downtown Santa Rosa',
        mode: 'serving_now',
        opens_at: '23:57',
        closes_at: '23:59'
      }
    });
    assert.equal(earlyCheckin.status, 200, `Expected early serving_now check-in 200: ${earlyCheckin.raw}`);
    assert.equal(
      earlyCheckin.json.live_service.status_key,
      'live_serving',
      'Serving now before preset opens_at must snap open immediately instead of contradicting as Opening later'
    );
    assert.equal(earlyCheckin.json.customer_listing.open, true);

    const openLaterSetup = await httpRequest(baseUrl, 'POST', '/api/vendor/checkin', {
      cookie: ownerA.cookie,
      body: {
        vendor_id: 'iniguez',
        location: 'Courthouse Square, Downtown Santa Rosa',
        mode: 'opening_later',
        opens_at: '23:58',
        closes_at: '23:59'
      }
    });
    assert.equal(openLaterSetup.status, 200);

    const startedEarly = await httpRequest(baseUrl, 'POST', '/api/vendor/service-status', {
      cookie: staffA.cookie,
      body: {
        vendor_id: 'iniguez',
        action: 'start_service'
      }
    });
    assert.equal(startedEarly.status, 200, `Expected start_service 200: ${startedEarly.raw}`);
    assert.equal(startedEarly.json.live_service.status_key, 'live_serving');
    assert.equal(startedEarly.json.customer_listing.open, true);
    console.log('PASS [7/7]: P-P1 early Serving-now snap and 1-tap start_service transition verified');

    console.log('\nALL VENDOR EXPERIENCE POSTGRESQL & HTTP INTEGRATION TESTS PASSED.');
  } finally {
    if (serverProc) {
      try {
        serverProc.kill('SIGKILL');
      } catch {}
    }
    if (appRuntimePool) await appRuntimePool.end().catch(() => {});
    if (migPool) await migPool.end().catch(() => {});
    await adminPool.end().catch(() => {});
    await pgCluster.stop();
  }
})().catch(err => {
  console.error('VENDOR EXPERIENCE INTEGRATION FAILURE:', err);
  process.exitCode = 1;
});
