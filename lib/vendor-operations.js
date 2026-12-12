// BiteShark Vendor Operations Service (`lib/vendor-operations.js`)
//
// Authoritative transactional service layer for the redesigned Vendor Experience:
//   - Authoritative daily operations snapshot (`loadVendorOperationsSnapshot`)
//   - Atomic check-in (`publishVendorCheckin`) coordinating `truck_settings`, today's `owner_schedule`,
//     shift-aligned `expires_at` (`America/Los_Angeles`), and optional `vendor_saved_locations`
//   - Daily service lifecycle transitions (`transitionVendorServiceStatus`: `serving`, `opening_later`,
//     `paused`, `sold_out`, `ended`, `update_hours`) decoupled from private-event catering availability
//   - Vendor-scoped Saved Locations CRUD (`listVendorSavedLocations`, `upsertVendorSavedLocation`,
//     `deleteVendorSavedLocation`) protected by `FORCE ROW LEVEL SECURITY` (`app.vendor_id`)
//   - Recurring Mon–Sun regular weekly operating hours (`saveVendorRegularWeeklyHours`)

import {
  UUID_RE,
  authorizeVendorTarget,
  reverifyVendorMembershipInTx,
  recordAuditLog,
  isWritePaused,
  evaluateEffectiveVendorRestrictions
} from './authz.js';
import { getActiveGovernanceContext } from './request-context.js';
import { withTransaction } from './db-tx.js';
import { isValidTimeValue, normalizeCalendarDate } from './dates.js';
import {
  validateCoordinates,
  findForbiddenSelfElevationField,
  getPacificClock,
  parseTimeMinutes,
  evaluateVendorDiscoveryRow
} from './discovery.js';

export const WEEKDAY_ORDER = Object.freeze(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
const WEEKDAY_SET = new Set(WEEKDAY_ORDER);

export const MIN_SHIFT_EXPIRY_MINUTES = 5;
export const MAX_SHIFT_EXPIRY_MINUTES = 1440; // 24 hours
export const DEFAULT_SHIFT_EXPIRY_MINUTES = 480; // 8 hours
export const MAX_SAVED_LOCATIONS_PER_VENDOR = 40;

export class VendorOpsError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
    this.isVendorOpsError = true;
  }
}

function normalizeHHMM(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  const s = String(raw).trim();
  if (!isValidTimeValue(s)) return null;
  return s.slice(0, 5);
}

/**
 * When a vendor explicitly chooses `Serving now` (or `start_service` / `resume`) slightly ahead
 * of a prepopulated or preset `opens_at` time (e.g. arriving at 10:45 AM with an 11:00 AM preset),
 * snap today's effective `opens_at` to the current Pacific minute (`HH:MM`) so `evaluateLiveWindow`
 * immediately shows the vendor as open rather than contradicted as `Opening later today`.
 */
export function snapOpensAtForImmediateService(opensAt, closesAt, pacificMinutes) {
  const normOpens = normalizeHHMM(opensAt);
  if (!normOpens || !Number.isFinite(pacificMinutes)) return normOpens;
  const oMins = parseTimeMinutes(normOpens);
  if (oMins === null) return normOpens;
  const cMins = parseTimeMinutes(normalizeHHMM(closesAt));
  // Preserve overnight tail windows (e.g. 20:00–02:00 at 01:15 AM where pacificMinutes < cMins)
  if (cMins !== null && oMins > cMins && pacificMinutes < cMins) {
    return normOpens;
  }
  if (pacificMinutes < oMins) {
    const safeMins = Math.max(0, Math.min(1439, Math.floor(pacificMinutes)));
    const hh = String(Math.floor(safeMins / 60)).padStart(2, '0');
    const mm = String(safeMins % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  return normOpens;
}

function sanitizePlainText(raw, maxLen) {
  if (raw === null || raw === undefined) return '';
  return String(raw)
    .replace(/[\x00-\x1f\x7f]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

/**
 * Computes a DST-aware UTC expiration ISO timestamp aligned with the vendor's Pacific `closes_at`
 * time (or an explicit `ttl_minutes` override), clamped strictly within `[now + 5m, now + 24h]`.
 */
export function resolveCheckinExpiration({ opensAt, closesAt, ttlMinutes, mode = 'serving_now', now = new Date() }) {
  if (ttlMinutes !== undefined && ttlMinutes !== null && ttlMinutes !== '') {
    const ttl = Number(ttlMinutes);
    if (!Number.isInteger(ttl) || ttl < MIN_SHIFT_EXPIRY_MINUTES || ttl > MAX_SHIFT_EXPIRY_MINUTES) {
      return {
        ok: false,
        error: `ttl_minutes must be a whole number between ${MIN_SHIFT_EXPIRY_MINUTES} and ${MAX_SHIFT_EXPIRY_MINUTES}.`
      };
    }
    return {
      ok: true,
      expiresAtIso: new Date(now.getTime() + ttl * 60 * 1000).toISOString(),
      ttlMinutes: ttl,
      alignedToClosing: false
    };
  }

  const closeMins = parseTimeMinutes(closesAt);
  const openMins = parseTimeMinutes(opensAt);
  if (closeMins === null) {
    return {
      ok: true,
      expiresAtIso: new Date(now.getTime() + DEFAULT_SHIFT_EXPIRY_MINUTES * 60 * 1000).toISOString(),
      ttlMinutes: DEFAULT_SHIFT_EXPIRY_MINUTES,
      alignedToClosing: false
    };
  }

  const clock = getPacificClock(now);
  const isOvernight = openMins !== null && openMins > closeMins;

  let deltaMinutes;
  if (isOvernight) {
    if (clock.pacificMinutes < closeMins && mode === 'serving_now') {
      deltaMinutes = closeMins - clock.pacificMinutes;
    } else {
      deltaMinutes = 1440 - clock.pacificMinutes + closeMins;
    }
  } else {
    deltaMinutes = closeMins - clock.pacificMinutes;
    if (deltaMinutes <= 0) {
      return {
        ok: false,
        error:
          'Closing time has already passed for today in Pacific time. Choose a later closing time (or an earlier opening time for overnight service).'
      };
    }
  }

  // Refine against America/Los_Angeles wall clock across DST transitions
  let targetMs = now.getTime() + deltaMinutes * 60 * 1000;
  const checkClock = getPacificClock(new Date(targetMs));
  let diff = closeMins - checkClock.pacificMinutes;
  if (diff > 720) diff -= 1440;
  if (diff < -720) diff += 1440;
  if (diff !== 0 && Math.abs(diff) <= 120) {
    targetMs += diff * 60 * 1000;
  }

  // Clamp strictly within server-supported [5m, 1440m] window
  const minMs = now.getTime() + MIN_SHIFT_EXPIRY_MINUTES * 60 * 1000;
  const maxMs = now.getTime() + MAX_SHIFT_EXPIRY_MINUTES * 60 * 1000;
  const clampedMs = Math.max(minMs, Math.min(maxMs, targetMs));
  const computedTtl = Math.max(
    MIN_SHIFT_EXPIRY_MINUTES,
    Math.min(MAX_SHIFT_EXPIRY_MINUTES, Math.round((clampedMs - now.getTime()) / 60000))
  );

  return {
    ok: true,
    expiresAtIso: new Date(clampedMs).toISOString(),
    ttlMinutes: computedTtl,
    alignedToClosing: true
  };
}

export function normalizeRegularWeeklyHoursMap(raw) {
  const normalized = {};
  const src = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  for (const day of WEEKDAY_ORDER) {
    const entry = src[day];
    if (entry && typeof entry === 'object') {
      const enabled = entry.enabled === true;
      const opens = normalizeHHMM(entry.opens);
      const closes = normalizeHHMM(entry.closes);
      normalized[day] = {
        enabled,
        opens: enabled ? opens : opens || null,
        closes: enabled ? closes : closes || null
      };
    } else {
      normalized[day] = { enabled: false, opens: null, closes: null };
    }
  }
  return normalized;
}

function hasConfiguredWeeklyHours(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return false;
  return WEEKDAY_ORDER.some(day => raw[day] && typeof raw[day] === 'object' && typeof raw[day].enabled === 'boolean');
}

/**
 * Resolves read access for `GET /api/vendor/operations`:
 *   - Direct vendor member (`owner` or `staff`), even if suspended (read-only view of restriction state)
 *   - Platform `Admin: Mod` (strictly read-only vendor preview)
 *   - Platform `Admin: Top` (read-only preview unless active Act-on-Behalf headers match `vendorId`)
 */
export async function authorizeVendorOperationsRead(ctx, requestedVendorId, dbClient) {
  if (!ctx || !ctx.authenticated) {
    return { ok: false, status: 401, code: 'AUTH_REQUIRED', error: 'Sign in is required.' };
  }

  const cleanRequested = typeof requestedVendorId === 'string' ? requestedVendorId.trim() : '';
  if (cleanRequested.length > 80) {
    return { ok: false, status: 400, code: 'INVALID_VENDOR_ID', error: 'Invalid vendor identifier.' };
  }

  let targetVendorId = cleanRequested;
  if (!targetVendorId) {
    if (ctx.memberships.size >= 1) {
      targetVendorId = Array.from(ctx.memberships.keys())[0];
    } else {
      return {
        ok: false,
        status: 403,
        code: 'NO_VENDOR_MEMBERSHIP',
        error: 'No food business is linked to this account yet.'
      };
    }
  }

  const directMem = ctx.memberships.get(targetVendorId);
  const reqGov = getActiveGovernanceContext();
  const explicitAob = Boolean(
    ctx.isTopAdmin &&
      reqGov?.actOnBehalf &&
      reqGov.actOnBehalf.vendorId === targetVendorId &&
      typeof reqGov.actOnBehalf.reason === 'string' &&
      reqGov.actOnBehalf.reason.length >= 8
  );

  if (directMem && !explicitAob) {
    const suspended = Boolean(directMem.restrictions?.vendor_access_suspended);
    return {
      ok: true,
      vendorId: directMem.vendor_id,
      role: directMem.role,
      previewReadOnly: false,
      actOnBehalfActive: false,
      canMutate: !suspended,
      canEditBusiness: directMem.role === 'owner' && !suspended
    };
  }

  if (ctx.isModAdmin) {
    const { rows } = await dbClient.query('SELECT id FROM vendors WHERE id = $1', [targetVendorId]);
    if (!rows.length) {
      return { ok: false, status: 404, code: 'VENDOR_NOT_FOUND', error: 'Selected food business was not found.' };
    }
    if (explicitAob) {
      return {
        ok: true,
        vendorId: targetVendorId,
        role: 'platform_admin',
        previewReadOnly: false,
        actOnBehalfActive: true,
        canMutate: true,
        canEditBusiness: true
      };
    }
    return {
      ok: true,
      vendorId: targetVendorId,
      role: 'admin_preview',
      previewReadOnly: true,
      actOnBehalfActive: false,
      canMutate: false,
      canEditBusiness: false
    };
  }

  return {
    ok: false,
    status: 403,
    code: 'FORBIDDEN_VENDOR',
    error: 'You do not have permission for this food business.'
  };
}

function serializeSavedLocationRow(row) {
  return {
    id: row.id,
    vendor_id: row.vendor_id,
    label: row.label,
    location_text: row.location_text,
    lat: row.lat !== null && row.lat !== undefined ? Number(row.lat) : null,
    lng: row.lng !== null && row.lng !== undefined ? Number(row.lng) : null,
    has_coordinates: row.lat !== null && row.lat !== undefined && row.lng !== null && row.lng !== undefined,
    location_accuracy: row.location_accuracy || 'owner_text_only',
    location_note: row.location_note || null,
    usual_opens_at: normalizeHHMM(row.usual_opens_at),
    usual_closes_at: normalizeHHMM(row.usual_closes_at),
    last_used_at: row.last_used_at ? new Date(row.last_used_at).toISOString() : null,
    use_count: Number(row.use_count || 0),
    updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : null
  };
}

async function querySingleVendorDiscoveryRowInTx(tx, vendorId, clock) {
  const { rows } = await tx.query(
    `WITH sched_latest AS (
       SELECT truck_id, max(updated_at) AS max_sched_updated_at
       FROM owner_schedule
       WHERE truck_id = $3
       GROUP BY truck_id
     )
     SELECT
       v.id,
       v.sort_order,
       v.canonical_name,
       v.section,
       v.cuisine,
       v.emoji,
       v.city,
       v.listing_kind,
       v.kind_label,
       v.listing_type,
       v.popup,
       v.extra,
       v.blurb,
       v.special_note,
       v.source_url,
       v.story_source_url,
       v.checked_label,
       v.price,
       v.color,
       v.tags,
       v.rating,
       v.reviews,
       v.featured,
       v.curated_location,
       v.curated_lat,
       v.curated_lng,
       v.curated_location_source,
       v.curated_location_accuracy,
       v.curated_hours,
       v.recurring_schedule,
       v.verified,
       v.verification_status,
       v.photo,
       v.photo_rights_verified,
       v.event_bookable,
       v.is_active,
       v.ownership_status,
       v.hidden_from_discovery,
       v.bookings_restricted,
       v.vendor_access_suspended,
       v.pager_restricted,
       v.needs_info_correction,
       v.correction_note,
       v.restriction_reason,
       v.restriction_authority,
       v.temp_restriction_expires_at,
       v.updated_at AS v_updated_at,
       op.display_name AS op_display_name,
       op.description AS op_description,
       op.cuisine AS op_cuisine,
       op.accepting_bookings AS op_accepting_bookings,
       op.regular_weekly_hours AS op_regular_weekly_hours,
       op.updated_at AS op_updated_at,
       ts.truck_id AS ts_truck_id,
       ts.location AS ts_location,
       ts.lat AS ts_lat,
       ts.lng AS ts_lng,
       ts.location_source AS ts_location_source,
       ts.location_accuracy AS ts_location_accuracy,
       ts.is_open AS ts_is_open,
       ts.service_status AS ts_service_status,
       ts.location_note AS ts_location_note,
       ts.opens_at AS ts_opens_at,
       ts.closes_at AS ts_closes_at,
       ts.observed_at AS ts_observed_at,
       ts.expires_at AS ts_expires_at,
       ts.updated_at AS ts_updated_at,
       os_today.id AS os_id,
       os_today.opens_at AS os_opens_at,
       os_today.closes_at AS os_closes_at,
       os_today.location AS os_location,
       os_today.status AS os_status,
       os_today.catering_unavailable AS os_catering_unavailable,
       os_today.updated_at AS os_updated_at,
       os_yest.opens_at AS ys_opens_at,
       os_yest.closes_at AS ys_closes_at,
       os_yest.location AS ys_location,
       os_yest.status AS ys_status,
       os_yest.updated_at AS ys_updated_at,
       sl.max_sched_updated_at AS any_os_updated_at
     FROM vendors v
     LEFT JOIN owner_profiles op ON op.truck_id = v.id
     LEFT JOIN truck_settings ts ON ts.truck_id = v.id
     LEFT JOIN owner_schedule os_today ON os_today.truck_id = v.id AND os_today.service_date = $1
     LEFT JOIN owner_schedule os_yest ON os_yest.truck_id = v.id AND os_yest.service_date = $2
     LEFT JOIN sched_latest sl ON sl.truck_id = v.id
     WHERE v.id = $3`,
    [clock.pacificToday, clock.pacificYesterday, vendorId]
  );
  return rows[0] || null;
}

function classifyLiveOperationalStatus(row, listing, clock) {
  const tsPresent = Boolean(row.ts_truck_id);
  const tsExpiresMs = row.ts_expires_at ? new Date(row.ts_expires_at).getTime() : 0;
  const tsExpired = tsPresent && tsExpiresMs > 0 ? tsExpiresMs <= clock.nowMs : false;
  const tsObservedPacific = row.ts_observed_at
    ? getPacificClock(new Date(row.ts_observed_at)).pacificToday
    : row.ts_updated_at
      ? getPacificClock(new Date(row.ts_updated_at)).pacificToday
      : null;

  if (listing.schedule_status === 'sold_out_today') {
    return 'sold_out';
  }
  if (listing.schedule_status === 'ended_today') {
    return 'ended';
  }
  if (listing.schedule_status === 'owner_paused_today') {
    return 'paused';
  }
  if (listing.schedule_status === 'unavailable_today') {
    return 'closed_today';
  }
  if (listing.schedule_status === 'opening_soon') {
    return 'opening_soon';
  }
  if (listing.open === true && listing.is_confirmed_service === true) {
    if (tsPresent && !tsExpired) {
      return 'live_serving';
    }
    return 'scheduled_not_checked_in';
  }
  if (row.os_status === 'scheduled') {
    const oMins = parseTimeMinutes(row.os_opens_at);
    if (oMins !== null && clock.pacificMinutes < oMins) {
      return 'scheduled_opening_later';
    }
    return 'scheduled_closed';
  }
  if (tsPresent && tsExpired && tsObservedPacific === clock.pacificToday) {
    return 'location_expired';
  }
  return 'not_serving';
}

function deriveHoursPrepopulation({ row, regularWeeklyConfigured, regularWeeklyMap, savedLocations, clock }) {
  // 1. Today's published date-specific schedule (`owner_schedule`)
  if (row.os_status === 'scheduled' && (row.os_opens_at || row.os_closes_at)) {
    return {
      source: 'today_schedule',
      is_published_today: true,
      label: "Loaded from today's published schedule",
      opens_at: normalizeHHMM(row.os_opens_at),
      closes_at: normalizeHHMM(row.os_closes_at),
      location: row.os_location || null
    };
  }

  // 2. Non-expired or today's live hours already entered
  if (row.ts_truck_id && (row.ts_opens_at || row.ts_closes_at)) {
    const tsObsDate = row.ts_observed_at ? getPacificClock(new Date(row.ts_observed_at)).pacificToday : null;
    if (tsObsDate === clock.pacificToday) {
      return {
        source: 'today_live',
        is_published_today: Boolean(row.ts_expires_at && new Date(row.ts_expires_at).getTime() > clock.nowMs),
        label: "Today's service hours",
        opens_at: normalizeHHMM(row.ts_opens_at),
        closes_at: normalizeHHMM(row.ts_closes_at),
        location: row.ts_location || null
      };
    }
  }

  // 3. Vendor's configured Regular Weekly Hours for today's Pacific weekday
  if (regularWeeklyConfigured) {
    const todayEntry = regularWeeklyMap[clock.pacificWeekday];
    if (todayEntry && todayEntry.enabled && (todayEntry.opens || todayEntry.closes)) {
      return {
        source: 'regular_weekly',
        is_published_today: false,
        label: `From your regular ${clock.pacificWeekday} hours`,
        opens_at: todayEntry.opens,
        closes_at: todayEntry.closes,
        location: null
      };
    }
  }

  // 4. Recently used live shift hours (explicitly marked as a suggestion, never published!)
  if (row.ts_truck_id && (row.ts_opens_at || row.ts_closes_at)) {
    return {
      source: 'recent_suggestion',
      is_published_today: false,
      label: 'Suggested from your last check-in (confirm before going live)',
      opens_at: normalizeHHMM(row.ts_opens_at),
      closes_at: normalizeHHMM(row.ts_closes_at),
      location: null
    };
  }

  // 5. Most recently used saved spot with usual hours
  const spotWithHours = savedLocations.find(s => s.usual_opens_at && s.usual_closes_at);
  if (spotWithHours) {
    return {
      source: 'saved_spot_suggestion',
      is_published_today: false,
      label: `Suggested from saved spot "${spotWithHours.label}"`,
      opens_at: spotWithHours.usual_opens_at,
      closes_at: spotWithHours.usual_closes_at,
      location: null
    };
  }

  return {
    source: 'none',
    is_published_today: false,
    label: null,
    opens_at: null,
    closes_at: null,
    location: null
  };
}

export async function buildOperationsSnapshotInTx(tx, { vendorId, readAuth, ctx, now = new Date() }) {
  const clock = getPacificClock(now);
  await tx.query("SELECT set_config('app.vendor_id', $1, true)", [vendorId]);

  const row = await querySingleVendorDiscoveryRowInTx(tx, vendorId, clock);
  if (!row) {
    throw new VendorOpsError(404, 'VENDOR_NOT_FOUND', 'Selected food business was not found.');
  }

  const [upcomingRes, savedRes, pagerCountRes, bookingStatsRes] = await Promise.all([
    tx.query(
      `SELECT id, truck_id, to_char(service_date, 'YYYY-MM-DD') AS service_date,
              opens_at, closes_at, location, status, catering_unavailable, updated_at
       FROM owner_schedule
       WHERE truck_id = $1 AND service_date >= $2
       ORDER BY service_date ASC
       LIMIT 30`,
      [vendorId, clock.pacificToday]
    ),
    tx.query(
      `SELECT id, vendor_id, label, location_text, lat, lng, location_accuracy, location_note,
              usual_opens_at, usual_closes_at, last_used_at, use_count, updated_at
       FROM vendor_saved_locations
       WHERE vendor_id = $1
       ORDER BY last_used_at DESC NULLS LAST, use_count DESC, updated_at DESC
       LIMIT 40`,
      [vendorId]
    ),
    tx.query(
      `SELECT
         count(*) FILTER (WHERE status = 'cooking')::int AS cooking_count,
         count(*) FILTER (WHERE status = 'ready')::int AS ready_count,
         count(*)::int AS active_total
       FROM pickup_pagers
       WHERE vendor_id = $1
         AND status IN ('cooking', 'ready')
         AND expires_at > $2::timestamptz`,
      [vendorId, now.toISOString()]
    ),
    tx.query(
      `SELECT
         count(*)::int AS total_requests,
         count(*) FILTER (WHERE status = 'pending')::int AS pending,
         count(*) FILTER (WHERE status = 'accepted')::int AS accepted
       FROM bookings
       WHERE truck_id = $1`,
      [vendorId]
    )
  ]);

  const listing = evaluateVendorDiscoveryRow(row, { clock });
  const restrictions = evaluateEffectiveVendorRestrictions(row, clock.nowMs);
  const statusKey = classifyLiveOperationalStatus(row, listing, clock);

  const tsPresent = Boolean(row.ts_truck_id);
  const tsExpiresMs = row.ts_expires_at ? new Date(row.ts_expires_at).getTime() : 0;
  const tsActive = tsPresent && tsExpiresMs > clock.nowMs && statusKey !== 'ended';
  const remainingMinutes = tsActive ? Math.max(0, Math.round((tsExpiresMs - clock.nowMs) / 60000)) : null;

  const savedLocations = savedRes.rows.map(serializeSavedLocationRow);
  const regularWeeklyConfigured = hasConfiguredWeeklyHours(row.op_regular_weekly_hours);
  const regularWeeklyMap = normalizeRegularWeeklyHoursMap(row.op_regular_weekly_hours);
  const hoursSuggestion = deriveHoursPrepopulation({
    row,
    regularWeeklyConfigured,
    regularWeeklyMap,
    savedLocations,
    clock
  });

  const upcomingSchedule = upcomingRes.rows.map(r => ({
    id: r.id,
    truck_id: r.truck_id,
    service_date: normalizeCalendarDate(r.service_date),
    opens_at: normalizeHHMM(r.opens_at),
    closes_at: normalizeHHMM(r.closes_at),
    location: r.location || null,
    status: r.status,
    catering_unavailable:
      typeof r.catering_unavailable === 'boolean' ? r.catering_unavailable : r.status === 'unavailable',
    updated_at: r.updated_at ? new Date(r.updated_at).toISOString() : null
  }));

  const todayScheduleRow = upcomingSchedule.find(s => s.service_date === clock.pacificToday) || null;

  const recentLocation =
    tsPresent &&
    typeof row.ts_location === 'string' &&
    row.ts_location.trim() &&
    row.ts_location.trim() !== 'Sonoma County · update live location'
      ? {
          location_text: row.ts_location.trim(),
          lat: row.ts_lat !== null && row.ts_lat !== undefined ? Number(row.ts_lat) : null,
          lng: row.ts_lng !== null && row.ts_lng !== undefined ? Number(row.ts_lng) : null,
          has_coordinates: row.ts_lat !== null && row.ts_lat !== undefined && row.ts_lng !== null && row.ts_lng !== undefined,
          location_accuracy: row.ts_location_accuracy || 'owner_text_only',
          location_note: row.ts_location_note || null,
          opens_at: normalizeHHMM(row.ts_opens_at),
          closes_at: normalizeHHMM(row.ts_closes_at),
          observed_at: row.ts_observed_at ? new Date(row.ts_observed_at).toISOString() : null
        }
      : null;

  const writePaused = isWritePaused('owner');

  return {
    ok: true,
    vendor_id: vendorId,
    role: readAuth.role,
    preview_read_only: readAuth.previewReadOnly,
    act_on_behalf_active: readAuth.actOnBehalfActive,
    can_mutate: readAuth.canMutate && !writePaused,
    can_edit_business: readAuth.canEditBusiness && !writePaused,
    write_paused: writePaused,
    server_now: now.toISOString(),
    pacific_today: clock.pacificToday,
    pacific_weekday: clock.pacificWeekday,
    memberships: Array.from(ctx.memberships.values()).map(m => ({
      vendor_id: m.vendor_id,
      role: m.role,
      role_label: m.role_label,
      canonical_name: m.canonical_name
    })),
    business: {
      id: row.id,
      name: listing.name,
      canonical_name: row.canonical_name,
      cuisine: listing.cuisine,
      city: row.city,
      emoji: listing.emoji,
      listing_kind: row.listing_kind,
      listing_type: listing.listing_type,
      description: listing.blurb,
      curated_location: row.curated_location,
      curated_hours: row.curated_hours,
      event_bookable: Boolean(row.event_bookable),
      accepting_bookings: Boolean(listing.accepting_bookings),
      profile_accepting_bookings:
        row.op_accepting_bookings === null || row.op_accepting_bookings === undefined
          ? true
          : Boolean(row.op_accepting_bookings),
      verified: Boolean(listing.verified),
      verification_status: listing.verification_status,
      photo_rights_verified: Boolean(listing.photo_rights_verified),
      is_publicly_visible: row.is_active !== false && !restrictions.hidden_from_discovery,
      restrictions: {
        ...restrictions,
        correction_note: row.correction_note || null,
        restriction_reason: row.restriction_reason || null
      }
    },
    live_service: {
      status_key: statusKey,
      is_publicly_open: listing.open === true,
      is_confirmed_live: listing.is_confirmed_service === true,
      service_status: row.ts_service_status || null,
      has_active_checkin: tsActive,
      location: listing.location,
      checked_in_location: tsPresent ? row.ts_location : null,
      lat: listing.lat,
      lng: listing.lng,
      checked_in_lat: tsPresent && row.ts_lat !== null && row.ts_lat !== undefined ? Number(row.ts_lat) : null,
      checked_in_lng: tsPresent && row.ts_lng !== null && row.ts_lng !== undefined ? Number(row.ts_lng) : null,
      coordinates_confirmed: listing.location_accuracy === 'owner_reported_coords' || listing.location_accuracy === 'venue_address' || listing.location_accuracy === 'verified_coordinate',
      location_accuracy: listing.location_accuracy,
      location_source: listing.location_source,
      location_note: tsActive && row.ts_location_note ? row.ts_location_note : null,
      opens_at: tsActive ? normalizeHHMM(row.ts_opens_at) || todayScheduleRow?.opens_at || null : todayScheduleRow?.opens_at || null,
      closes_at: tsActive ? normalizeHHMM(row.ts_closes_at) || todayScheduleRow?.closes_at || null : todayScheduleRow?.closes_at || null,
      public_hours_text: listing.hours,
      observed_at: tsPresent && row.ts_observed_at ? new Date(row.ts_observed_at).toISOString() : null,
      expires_at: tsPresent && row.ts_expires_at ? new Date(row.ts_expires_at).toISOString() : null,
      remaining_minutes: remainingMinutes
    },
    customer_listing: listing,
    today_schedule: todayScheduleRow,
    hours_prepopulation: hoursSuggestion,
    upcoming_schedule: upcomingSchedule,
    regular_weekly_hours: {
      configured: regularWeeklyConfigured,
      days: regularWeeklyMap
    },
    saved_locations: savedLocations,
    recent_location: recentLocation,
    counts: {
      active_pagers: Number(pagerCountRes.rows[0]?.active_total || 0),
      cooking_pagers: Number(pagerCountRes.rows[0]?.cooking_count || 0),
      ready_pagers: Number(pagerCountRes.rows[0]?.ready_count || 0),
      total_inquiries: Number(bookingStatsRes.rows[0]?.total_requests || 0),
      pending_inquiries: Number(bookingStatsRes.rows[0]?.pending || 0),
      accepted_inquiries: Number(bookingStatsRes.rows[0]?.accepted || 0)
    }
  };
}

export async function loadVendorOperationsSnapshot(dbAdapter, { ctx, vendorId, now = new Date() }) {
  const readAuth = await authorizeVendorOperationsRead(ctx, vendorId, dbAdapter);
  if (!readAuth.ok) {
    throw new VendorOpsError(readAuth.status, readAuth.code || 'FORBIDDEN', readAuth.error);
  }
  return withTransaction(dbAdapter, async tx =>
    buildOperationsSnapshotInTx(tx, {
      vendorId: readAuth.vendorId,
      readAuth,
      ctx,
      now
    })
  );
}

/**
 * Atomic Check-In (`POST /api/vendor/checkin`):
 *   1. Validates location, optional coordinates, optional operational note, today's hours,
 *      mode (`serving_now` | `opening_later`), and shift-aligned expiration (`<= 24h`).
 *   2. Upserts `truck_settings` and synchronizes today's `owner_schedule` row inside one transaction
 *      (preserving any existing `catering_unavailable` flag on today's schedule!).
 *   3. Optionally remembers or updates usage on `vendor_saved_locations` under Forced RLS.
 *   4. Records an immutable `audit_logs` entry and returns the fresh operations snapshot.
 */
export async function publishVendorCheckin(dbAdapter, { ctx, body, now = new Date() }) {
  if (isWritePaused('owner')) {
    throw new VendorOpsError(
      503,
      'WRITE_PAUSED',
      'Vendor publishing is temporarily paused for maintenance. Your public listing was not changed.'
    );
  }

  const b = body && typeof body === 'object' ? body : {};
  const forbiddenField = findForbiddenSelfElevationField(b);
  if (forbiddenField) {
    throw new VendorOpsError(
      403,
      'FORBIDDEN_SELF_ELEVATION',
      'Verification status and photo rights are controlled by platform review and cannot be modified by vendors.'
    );
  }

  const authz = await authorizeVendorTarget(ctx, b.vendor_id || b.truck_id, 'staff', dbAdapter);
  if (!authz.ok) {
    throw new VendorOpsError(authz.status, authz.code || 'FORBIDDEN', authz.error);
  }

  const location = sanitizePlainText(b.location, 200);
  if (location.length < 2 || location.length > 160) {
    throw new VendorOpsError(400, 'INVALID_LOCATION', 'Enter where you are serving (2–160 characters).');
  }

  const locationNoteRaw = b.location_note === undefined || b.location_note === null ? '' : sanitizePlainText(b.location_note, 200);
  if (typeof b.location_note === 'string' && b.location_note.trim().length > 160) {
    throw new VendorOpsError(400, 'INVALID_LOCATION_NOTE', 'Spot note cannot exceed 160 characters.');
  }
  const locationNote = locationNoteRaw || null;

  const coords = validateCoordinates(b.lat, b.lng);
  if (!coords.ok) {
    throw new VendorOpsError(400, 'INVALID_COORDINATES', coords.error);
  }

  const mode = b.mode === 'opening_later' ? 'opening_later' : 'serving_now';
  const rawOpens = b.opens_at === undefined || b.opens_at === null || b.opens_at === '' ? null : String(b.opens_at).trim();
  const rawCloses = b.closes_at === undefined || b.closes_at === null || b.closes_at === '' ? null : String(b.closes_at).trim();
  if ((rawOpens && !isValidTimeValue(rawOpens)) || (rawCloses && !isValidTimeValue(rawCloses))) {
    throw new VendorOpsError(400, 'INVALID_HOURS', 'Opening and closing times must use HH:MM format.');
  }
  const opensAt = normalizeHHMM(rawOpens);
  const closesAt = normalizeHHMM(rawCloses);
  if (mode === 'opening_later' && !opensAt) {
    throw new VendorOpsError(400, 'OPENING_TIME_REQUIRED', 'Choose an opening time when scheduling to open later today.');
  }

  const clock = getPacificClock(now);
  const effectiveTodayOpensAt =
    mode === 'serving_now' ? snapOpensAtForImmediateService(opensAt, closesAt, clock.pacificMinutes) : opensAt;

  const expiry = resolveCheckinExpiration({
    opensAt: effectiveTodayOpensAt,
    closesAt,
    ttlMinutes: b.ttl_minutes,
    mode,
    now
  });
  if (!expiry.ok) {
    throw new VendorOpsError(400, 'INVALID_EXPIRATION', expiry.error);
  }

  const savedLocationId =
    typeof b.saved_location_id === 'string' && b.saved_location_id.trim()
      ? b.saved_location_id.trim()
      : null;
  if (savedLocationId && !UUID_RE.test(savedLocationId)) {
    throw new VendorOpsError(400, 'INVALID_SAVED_LOCATION_ID', 'Invalid saved location identifier.');
  }

  const rememberLocation = b.remember_location === true;
  const savedLabelRaw = sanitizePlainText(b.saved_location_label, 90);
  const savedLabel = savedLabelRaw || location.slice(0, 60);

  const locationAccuracy = coords.hasCoords ? 'owner_reported_coords' : 'owner_text_only';
  const serviceStatus = mode === 'opening_later' ? 'opening_later' : 'serving';
  const observedAtIso = now.toISOString();

  // Determine whether `is_open` is currently true right now
  let isOpenFlag = mode === 'serving_now';
  if (mode === 'opening_later' && opensAt) {
    const oMins = parseTimeMinutes(opensAt);
    const cMins = parseTimeMinutes(closesAt);
    if (oMins !== null && (cMins === null || (oMins < cMins && clock.pacificMinutes >= oMins && clock.pacificMinutes < cMins))) {
      isOpenFlag = true;
    }
  }

  return withTransaction(dbAdapter, async tx => {
    const verifiedAuthz = await reverifyVendorMembershipInTx(tx, ctx, authz.vendorId, 'staff', {
      vendorLockMode: 'NO KEY UPDATE'
    });
    if (!verifiedAuthz.ok) {
      throw new VendorOpsError(verifiedAuthz.status, verifiedAuthz.code || 'FORBIDDEN', verifiedAuthz.error);
    }

    await tx.query("SELECT set_config('app.vendor_id', $1, true)", [authz.vendorId]);

    await tx.query(
      `INSERT INTO truck_settings (
         truck_id, location, lat, lng, location_source, location_accuracy,
         is_open, service_status, location_note, opens_at, closes_at, observed_at, expires_at, updated_at
       )
       VALUES ($1, $2, $3, $4, 'owner_reported', $5, $6, $7, $8, $9, $10, $11, $12, now())
       ON CONFLICT (truck_id) DO UPDATE
         SET location = EXCLUDED.location,
             lat = EXCLUDED.lat,
             lng = EXCLUDED.lng,
             location_source = 'owner_reported',
             location_accuracy = EXCLUDED.location_accuracy,
             is_open = EXCLUDED.is_open,
             service_status = EXCLUDED.service_status,
             location_note = EXCLUDED.location_note,
             opens_at = EXCLUDED.opens_at,
             closes_at = EXCLUDED.closes_at,
             observed_at = EXCLUDED.observed_at,
             expires_at = EXCLUDED.expires_at,
             updated_at = now()`,
      [
        authz.vendorId,
        location,
        coords.lat,
        coords.lng,
        locationAccuracy,
        isOpenFlag,
        serviceStatus,
        locationNote,
        effectiveTodayOpensAt,
        closesAt,
        observedAtIso,
        expiry.expiresAtIso
      ]
    );

    // Synchronize today's `owner_schedule` row when hours are published (or if a row already exists today),
    // preserving any explicit `catering_unavailable` setting so private-event bookings remain decoupled!
    const { rows: existingTodaySched } = await tx.query(
      `SELECT id, catering_unavailable FROM owner_schedule WHERE truck_id = $1 AND service_date = $2 FOR UPDATE`,
      [authz.vendorId, clock.pacificToday]
    );
    if (effectiveTodayOpensAt || closesAt || existingTodaySched.length > 0) {
      const preserveCateringBlock = existingTodaySched[0] ? Boolean(existingTodaySched[0].catering_unavailable) : false;
      await tx.query(
        `INSERT INTO owner_schedule (
           truck_id, service_date, opens_at, closes_at, location, status, catering_unavailable, updated_at
         )
         VALUES ($1, $2, $3, $4, $5, 'scheduled', $6, now())
         ON CONFLICT (truck_id, service_date) DO UPDATE
           SET opens_at = COALESCE(EXCLUDED.opens_at, owner_schedule.opens_at),
               closes_at = COALESCE(EXCLUDED.closes_at, owner_schedule.closes_at),
               location = EXCLUDED.location,
               status = 'scheduled',
               updated_at = now()`,
        [authz.vendorId, clock.pacificToday, effectiveTodayOpensAt, closesAt, location, preserveCateringBlock]
      );
    }

    if (savedLocationId) {
      await tx.query(
        `UPDATE vendor_saved_locations
         SET last_used_at = $3::timestamptz,
             use_count = use_count + 1,
             updated_at = now()
         WHERE id = $1 AND vendor_id = $2`,
        [savedLocationId, authz.vendorId, observedAtIso]
      );
    } else if (rememberLocation) {
      const { rows: countRows } = await tx.query(
        'SELECT count(*)::int AS cnt FROM vendor_saved_locations WHERE vendor_id = $1',
        [authz.vendorId]
      );
      if (Number(countRows[0]?.cnt || 0) < MAX_SAVED_LOCATIONS_PER_VENDOR) {
        await tx.query(
          `INSERT INTO vendor_saved_locations (
             vendor_id, label, location_text, lat, lng, location_accuracy, location_note,
             usual_opens_at, usual_closes_at, last_used_at, use_count, created_by, updated_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10::timestamptz, 1, $11, now())
           ON CONFLICT (vendor_id, lower(btrim(label))) DO UPDATE
             SET location_text = EXCLUDED.location_text,
                 lat = EXCLUDED.lat,
                 lng = EXCLUDED.lng,
                 location_accuracy = EXCLUDED.location_accuracy,
                 location_note = COALESCE(EXCLUDED.location_note, vendor_saved_locations.location_note),
                 usual_opens_at = COALESCE(EXCLUDED.usual_opens_at, vendor_saved_locations.usual_opens_at),
                 usual_closes_at = COALESCE(EXCLUDED.usual_closes_at, vendor_saved_locations.usual_closes_at),
                 last_used_at = EXCLUDED.last_used_at,
                 use_count = vendor_saved_locations.use_count + 1,
                 updated_at = now()`,
          [
            authz.vendorId,
            savedLabel,
            location,
            coords.lat,
            coords.lng,
            locationAccuracy,
            locationNote,
            opensAt,
            closesAt,
            observedAtIso,
            ctx.user.id
          ]
        );
      }
    }

    await recordAuditLog(tx, {
      actorId: ctx.user.id,
      actorRole: verifiedAuthz.actorRole,
      vendorId: authz.vendorId,
      targetType: 'truck_settings',
      targetId: authz.vendorId,
      action: 'vendor.checkin.publish',
      metadata: {
        mode,
        service_status: serviceStatus,
        location_accuracy: locationAccuracy,
        has_hours: Boolean(opensAt || closesAt),
        expires_at: expiry.expiresAtIso,
        aligned_to_closing: expiry.alignedToClosing,
        remembered_spot: Boolean(rememberLocation)
      }
    });

    const readAuth = {
      vendorId: authz.vendorId,
      role: verifiedAuthz.actorRole,
      previewReadOnly: false,
      actOnBehalfActive: verifiedAuthz.actorRole === 'platform_admin',
      canMutate: true,
      canEditBusiness: verifiedAuthz.actorRole === 'owner' || verifiedAuthz.actorRole === 'platform_admin'
    };

    return buildOperationsSnapshotInTx(tx, {
      vendorId: authz.vendorId,
      readAuth,
      ctx,
      now
    });
  });
}

/**
 * Daily Service Lifecycle Transitions (`POST /api/vendor/service-status`):
 *   Actions: `pause`, `resume`, `sold_out`, `end_service`, `update_hours`, `update_note`
 */
export async function transitionVendorServiceStatus(dbAdapter, { ctx, body, now = new Date() }) {
  if (isWritePaused('owner')) {
    throw new VendorOpsError(
      503,
      'WRITE_PAUSED',
      'Vendor status updates are temporarily paused for maintenance. Your public listing was not changed.'
    );
  }

  const b = body && typeof body === 'object' ? body : {};
  const forbiddenField = findForbiddenSelfElevationField(b);
  if (forbiddenField) {
    throw new VendorOpsError(
      403,
      'FORBIDDEN_SELF_ELEVATION',
      'Verification status and photo rights are controlled by platform review and cannot be modified by vendors.'
    );
  }

  const authz = await authorizeVendorTarget(ctx, b.vendor_id || b.truck_id, 'staff', dbAdapter);
  if (!authz.ok) {
    throw new VendorOpsError(authz.status, authz.code || 'FORBIDDEN', authz.error);
  }

  const action = typeof b.action === 'string' ? b.action.trim() : '';
  const validActions = new Set(['start_service', 'pause', 'resume', 'sold_out', 'end_service', 'update_hours', 'update_note']);
  if (!validActions.has(action)) {
    throw new VendorOpsError(
      400,
      'INVALID_SERVICE_ACTION',
      'Choose a valid service action (start_service, pause, resume, sold_out, end_service, update_hours, or update_note).'
    );
  }

  const rawOpens = b.opens_at === undefined ? undefined : b.opens_at === null || b.opens_at === '' ? null : String(b.opens_at).trim();
  const rawCloses = b.closes_at === undefined ? undefined : b.closes_at === null || b.closes_at === '' ? null : String(b.closes_at).trim();
  if ((rawOpens && !isValidTimeValue(rawOpens)) || (rawCloses && !isValidTimeValue(rawCloses))) {
    throw new VendorOpsError(400, 'INVALID_HOURS', 'Opening and closing times must use HH:MM format.');
  }

  let nextNote = undefined;
  if (b.location_note !== undefined) {
    if (b.location_note !== null && typeof b.location_note !== 'string') {
      throw new VendorOpsError(400, 'INVALID_LOCATION_NOTE', 'Spot note must be plain text.');
    }
    if (typeof b.location_note === 'string' && b.location_note.trim().length > 160) {
      throw new VendorOpsError(400, 'INVALID_LOCATION_NOTE', 'Spot note cannot exceed 160 characters.');
    }
    nextNote = b.location_note ? sanitizePlainText(b.location_note, 160) || null : null;
  }

  const clock = getPacificClock(now);
  const nowIso = now.toISOString();

  return withTransaction(dbAdapter, async tx => {
    const verifiedAuthz = await reverifyVendorMembershipInTx(tx, ctx, authz.vendorId, 'staff', {
      vendorLockMode: 'NO KEY UPDATE'
    });
    if (!verifiedAuthz.ok) {
      throw new VendorOpsError(verifiedAuthz.status, verifiedAuthz.code || 'FORBIDDEN', verifiedAuthz.error);
    }

    await tx.query("SELECT set_config('app.vendor_id', $1, true)", [authz.vendorId]);

    const { rows: vendorRows } = await tx.query(
      'SELECT curated_location FROM vendors WHERE id = $1',
      [authz.vendorId]
    );
    const fallbackLocation = vendorRows[0]?.curated_location || 'Sonoma County · check with vendor';

    const { rows: tsRows } = await tx.query(
      'SELECT * FROM truck_settings WHERE truck_id = $1 FOR UPDATE',
      [authz.vendorId]
    );
    const cur = tsRows[0] || null;
    const { rows: todaySchedRows } = await tx.query(
      'SELECT id, location, opens_at, closes_at, status, catering_unavailable FROM owner_schedule WHERE truck_id = $1 AND service_date = $2 FOR UPDATE',
      [authz.vendorId, clock.pacificToday]
    );
    const todaySchedRow = todaySchedRows[0] || null;
    const curLocValid =
      cur && typeof cur.location === 'string' && cur.location.trim() && cur.location.trim() !== 'Sonoma County · update live location'
        ? cur.location.trim()
        : null;
    const schedLocValid =
      todaySchedRow && todaySchedRow.status === 'scheduled' && typeof todaySchedRow.location === 'string' && todaySchedRow.location.trim()
        ? todaySchedRow.location.trim()
        : null;
    const curExpiresMs = cur?.expires_at ? new Date(cur.expires_at).getTime() : 0;
    const stillValidExpiry = curExpiresMs > now.getTime();
    const activeCurLoc = stillValidExpiry ? curLocValid : null;
    const baseLocation = activeCurLoc || schedLocValid || curLocValid || fallbackLocation;

    let effectiveLat = stillValidExpiry || !schedLocValid ? (cur?.lat ?? null) : null;
    let effectiveLng = stillValidExpiry || !schedLocValid ? (cur?.lng ?? null) : null;
    let effectiveAccuracy =
      stillValidExpiry || !schedLocValid
        ? cur?.location_accuracy || 'owner_text_only'
        : 'owner_text_only';

    if ((effectiveLat === null || effectiveLng === null) && (activeCurLoc || schedLocValid)) {
      const lookupLoc = (activeCurLoc || schedLocValid).toLowerCase();
      const { rows: matchedSpots } = await tx.query(
        `SELECT lat, lng, location_accuracy
         FROM vendor_saved_locations
         WHERE vendor_id = $1
           AND lat IS NOT NULL AND lng IS NOT NULL
           AND (lower(btrim(location_text)) = $2 OR lower(btrim(label)) = $2)
         ORDER BY last_used_at DESC NULLS LAST, use_count DESC
         LIMIT 1`,
        [authz.vendorId, lookupLoc]
      );
      if (matchedSpots[0]) {
        effectiveLat = Number(matchedSpots[0].lat);
        effectiveLng = Number(matchedSpots[0].lng);
        effectiveAccuracy = matchedSpots[0].location_accuracy || 'owner_reported_coords';
      }
    }

    let effectiveOpens =
      rawOpens !== undefined
        ? normalizeHHMM(rawOpens)
        : (stillValidExpiry ? normalizeHHMM(cur?.opens_at) : null) ||
          normalizeHHMM(todaySchedRow?.opens_at) ||
          normalizeHHMM(cur?.opens_at);
    const effectiveCloses =
      rawCloses !== undefined
        ? normalizeHHMM(rawCloses)
        : (stillValidExpiry ? normalizeHHMM(cur?.closes_at) : null) ||
          normalizeHHMM(todaySchedRow?.closes_at) ||
          normalizeHHMM(cur?.closes_at);
    const effectiveNote = nextNote !== undefined ? nextNote : (stillValidExpiry ? cur?.location_note : null) || null;

    let nextIsOpen = Boolean(cur?.is_open);
    let nextServiceStatus = cur?.service_status || (nextIsOpen ? 'serving' : 'paused');
    let nextExpiresIso = stillValidExpiry
      ? new Date(curExpiresMs).toISOString()
      : new Date(now.getTime() + DEFAULT_SHIFT_EXPIRY_MINUTES * 60 * 1000).toISOString();

    if (action === 'pause') {
      nextIsOpen = false;
      nextServiceStatus = 'paused';
    } else if (action === 'sold_out') {
      nextIsOpen = false;
      nextServiceStatus = 'sold_out';
    } else if (action === 'end_service') {
      nextIsOpen = false;
      nextServiceStatus = 'ended';
      nextExpiresIso = nowIso; // Immediately expire active live pin without deleting permanent profile or future schedules
    } else if (action === 'resume' || action === 'start_service') {
      if (!curLocValid && !schedLocValid) {
        throw new VendorOpsError(400, 'CHECKIN_REQUIRED', 'Check in with your current location to go live.');
      }
      effectiveOpens = snapOpensAtForImmediateService(effectiveOpens, effectiveCloses, clock.pacificMinutes);
      const exp = resolveCheckinExpiration({
        opensAt: effectiveOpens,
        closesAt: effectiveCloses,
        ttlMinutes: b.ttl_minutes,
        mode: 'serving_now',
        now
      });
      nextExpiresIso = exp.ok
        ? exp.expiresAtIso
        : new Date(now.getTime() + DEFAULT_SHIFT_EXPIRY_MINUTES * 60 * 1000).toISOString();
      nextIsOpen = true;
      nextServiceStatus = 'serving';
      if (todaySchedRow) {
        await tx.query(
          `UPDATE owner_schedule
           SET opens_at = COALESCE($3, opens_at),
               closes_at = COALESCE($4, closes_at),
               location = COALESCE($5, location),
               status = 'scheduled',
               updated_at = now()
           WHERE id = $1 AND truck_id = $2`,
          [todaySchedRow.id, authz.vendorId, effectiveOpens, effectiveCloses, baseLocation]
        );
      }
    } else if (action === 'update_hours') {
      if (!effectiveOpens && !effectiveCloses) {
        throw new VendorOpsError(400, 'HOURS_REQUIRED', 'Provide opening and/or closing hours for today.');
      }
      if (nextServiceStatus === 'serving' || nextServiceStatus === 'opening_later' || tsRows.length > 0) {
        const mode = nextServiceStatus === 'opening_later' ? 'opening_later' : 'serving_now';
        const exp = resolveCheckinExpiration({
          opensAt: effectiveOpens,
          closesAt: effectiveCloses,
          ttlMinutes: b.ttl_minutes,
          mode,
          now
        });
        if (!exp.ok && stillValidExpiry) {
          throw new VendorOpsError(400, 'INVALID_EXPIRATION', exp.error);
        }
        if (exp.ok) {
          nextExpiresIso = exp.expiresAtIso;
        }
      }
      // Also synchronize today's `owner_schedule` hours without altering private-event `catering_unavailable`
      const { rows: todaySched } = await tx.query(
        'SELECT id, location, catering_unavailable FROM owner_schedule WHERE truck_id = $1 AND service_date = $2 FOR UPDATE',
        [authz.vendorId, clock.pacificToday]
      );
      const schedLoc = (stillValidExpiry ? cur?.location : null) || todaySched[0]?.location || null;
      const preserveCatering = todaySched[0] ? Boolean(todaySched[0].catering_unavailable) : false;
      await tx.query(
        `INSERT INTO owner_schedule (
           truck_id, service_date, opens_at, closes_at, location, status, catering_unavailable, updated_at
         )
         VALUES ($1, $2, $3, $4, $5, 'scheduled', $6, now())
         ON CONFLICT (truck_id, service_date) DO UPDATE
           SET opens_at = EXCLUDED.opens_at,
               closes_at = EXCLUDED.closes_at,
               location = COALESCE(EXCLUDED.location, owner_schedule.location),
               status = 'scheduled',
               updated_at = now()`,
        [authz.vendorId, clock.pacificToday, effectiveOpens, effectiveCloses, schedLoc, preserveCatering]
      );
      if (!cur) {
        // Vendor edited today's hours before checking in — do not fabricate a live location row!
        await recordAuditLog(tx, {
          actorId: ctx.user.id,
          actorRole: verifiedAuthz.actorRole,
          vendorId: authz.vendorId,
          targetType: 'owner_schedule',
          targetId: authz.vendorId,
          action: 'vendor.today_hours.update',
          metadata: { service_date: clock.pacificToday, opens_at: effectiveOpens, closes_at: effectiveCloses }
        });
        const readAuth = {
          vendorId: authz.vendorId,
          role: verifiedAuthz.actorRole,
          previewReadOnly: false,
          actOnBehalfActive: verifiedAuthz.actorRole === 'platform_admin',
          canMutate: true,
          canEditBusiness: verifiedAuthz.actorRole === 'owner' || verifiedAuthz.actorRole === 'platform_admin'
        };
        return buildOperationsSnapshotInTx(tx, { vendorId: authz.vendorId, readAuth, ctx, now });
      }
    } else if (action === 'update_note') {
      if (!cur) {
        throw new VendorOpsError(400, 'CHECKIN_REQUIRED', 'Check in first before adding a live spot note.');
      }
    }

    await tx.query(
      `INSERT INTO truck_settings (
         truck_id, location, lat, lng, location_source, location_accuracy,
         is_open, service_status, location_note, opens_at, closes_at, observed_at, expires_at, updated_at
       )
       VALUES ($1, $2, $3, $4, 'owner_reported', $5, $6, $7, $8, $9, $10, $11, $12, now())
       ON CONFLICT (truck_id) DO UPDATE
         SET location = EXCLUDED.location,
             lat = EXCLUDED.lat,
             lng = EXCLUDED.lng,
             location_accuracy = EXCLUDED.location_accuracy,
             is_open = EXCLUDED.is_open,
             service_status = EXCLUDED.service_status,
             location_note = EXCLUDED.location_note,
             opens_at = EXCLUDED.opens_at,
             closes_at = EXCLUDED.closes_at,
             observed_at = EXCLUDED.observed_at,
             expires_at = EXCLUDED.expires_at,
             updated_at = now()`,
      [
        authz.vendorId,
        baseLocation,
        effectiveLat,
        effectiveLng,
        effectiveAccuracy,
        nextIsOpen,
        nextServiceStatus,
        effectiveNote,
        effectiveOpens,
        effectiveCloses,
        nowIso,
        nextExpiresIso
      ]
    );

    await recordAuditLog(tx, {
      actorId: ctx.user.id,
      actorRole: verifiedAuthz.actorRole,
      vendorId: authz.vendorId,
      targetType: 'truck_settings',
      targetId: authz.vendorId,
      action: `vendor.service.${action}`,
      metadata: {
        service_status: nextServiceStatus,
        is_open: nextIsOpen,
        expires_at: nextExpiresIso
      }
    });

    const readAuth = {
      vendorId: authz.vendorId,
      role: verifiedAuthz.actorRole,
      previewReadOnly: false,
      actOnBehalfActive: verifiedAuthz.actorRole === 'platform_admin',
      canMutate: true,
      canEditBusiness: verifiedAuthz.actorRole === 'owner' || verifiedAuthz.actorRole === 'platform_admin'
    };

    return buildOperationsSnapshotInTx(tx, {
      vendorId: authz.vendorId,
      readAuth,
      ctx,
      now
    });
  });
}

export async function listVendorSavedLocations(dbAdapter, { ctx, vendorId }) {
  const readAuth = await authorizeVendorOperationsRead(ctx, vendorId, dbAdapter);
  if (!readAuth.ok) {
    throw new VendorOpsError(readAuth.status, readAuth.code || 'FORBIDDEN', readAuth.error);
  }
  return withTransaction(dbAdapter, async tx => {
    await tx.query("SELECT set_config('app.vendor_id', $1, true)", [readAuth.vendorId]);
    const { rows } = await tx.query(
      `SELECT id, vendor_id, label, location_text, lat, lng, location_accuracy, location_note,
              usual_opens_at, usual_closes_at, last_used_at, use_count, updated_at
       FROM vendor_saved_locations
       WHERE vendor_id = $1
       ORDER BY last_used_at DESC NULLS LAST, use_count DESC, updated_at DESC
       LIMIT 40`,
      [readAuth.vendorId]
    );
    return {
      ok: true,
      vendor_id: readAuth.vendorId,
      saved_locations: rows.map(serializeSavedLocationRow)
    };
  });
}

export async function upsertVendorSavedLocation(dbAdapter, { ctx, body }) {
  if (isWritePaused('owner')) {
    throw new VendorOpsError(503, 'WRITE_PAUSED', 'Saved location updates are temporarily paused for maintenance.');
  }
  const b = body && typeof body === 'object' ? body : {};
  const authz = await authorizeVendorTarget(ctx, b.vendor_id || b.truck_id, 'staff', dbAdapter);
  if (!authz.ok) {
    throw new VendorOpsError(authz.status, authz.code || 'FORBIDDEN', authz.error);
  }

  const editId = typeof b.id === 'string' && b.id.trim() ? b.id.trim() : null;
  if (editId && !UUID_RE.test(editId)) {
    throw new VendorOpsError(400, 'INVALID_ID', 'Invalid saved location identifier.');
  }

  const label = sanitizePlainText(b.label, 90);
  if (label.length < 1 || label.length > 80) {
    throw new VendorOpsError(400, 'INVALID_LABEL', 'Give this spot a short name (1–80 characters), like "Friday Brewery".');
  }

  const locationText = sanitizePlainText(b.location_text || b.location, 200);
  if (locationText.length < 2 || locationText.length > 160) {
    throw new VendorOpsError(400, 'INVALID_LOCATION', 'Enter an address or public spot description (2–160 characters).');
  }

  const locationNoteRaw = b.location_note === undefined || b.location_note === null ? '' : sanitizePlainText(b.location_note, 200);
  if (typeof b.location_note === 'string' && b.location_note.trim().length > 160) {
    throw new VendorOpsError(400, 'INVALID_LOCATION_NOTE', 'Spot note cannot exceed 160 characters.');
  }
  const locationNote = locationNoteRaw || null;

  const coords = validateCoordinates(b.lat, b.lng);
  if (!coords.ok) {
    throw new VendorOpsError(400, 'INVALID_COORDINATES', coords.error);
  }
  const locationAccuracy = coords.hasCoords ? 'owner_reported_coords' : 'owner_text_only';

  const rawOpens = b.usual_opens_at === undefined || b.usual_opens_at === null || b.usual_opens_at === '' ? null : String(b.usual_opens_at).trim();
  const rawCloses = b.usual_closes_at === undefined || b.usual_closes_at === null || b.usual_closes_at === '' ? null : String(b.usual_closes_at).trim();
  if ((rawOpens && !isValidTimeValue(rawOpens)) || (rawCloses && !isValidTimeValue(rawCloses))) {
    throw new VendorOpsError(400, 'INVALID_HOURS', 'Usual hours must use HH:MM format.');
  }
  const usualOpens = normalizeHHMM(rawOpens);
  const usualCloses = normalizeHHMM(rawCloses);

  return withTransaction(dbAdapter, async tx => {
    const verifiedAuthz = await reverifyVendorMembershipInTx(tx, ctx, authz.vendorId, 'staff', {
      vendorLockMode: 'NO KEY UPDATE'
    });
    if (!verifiedAuthz.ok) {
      throw new VendorOpsError(verifiedAuthz.status, verifiedAuthz.code || 'FORBIDDEN', verifiedAuthz.error);
    }

    await tx.query("SELECT set_config('app.vendor_id', $1, true)", [authz.vendorId]);

    let savedRow;
    if (editId) {
      const { rows } = await tx.query(
        `UPDATE vendor_saved_locations
         SET label = $3,
             location_text = $4,
             lat = $5,
             lng = $6,
             location_accuracy = $7,
             location_note = $8,
             usual_opens_at = $9,
             usual_closes_at = $10,
             updated_at = now()
         WHERE id = $1 AND vendor_id = $2
         RETURNING *`,
        [
          editId,
          authz.vendorId,
          label,
          locationText,
          coords.lat,
          coords.lng,
          locationAccuracy,
          locationNote,
          usualOpens,
          usualCloses
        ]
      );
      if (!rows.length) {
        throw new VendorOpsError(404, 'SAVED_LOCATION_NOT_FOUND', 'Saved spot was not found for this business.');
      }
      savedRow = rows[0];
    } else {
      const { rows: countRows } = await tx.query(
        'SELECT count(*)::int AS cnt FROM vendor_saved_locations WHERE vendor_id = $1',
        [authz.vendorId]
      );
      if (Number(countRows[0]?.cnt || 0) >= MAX_SAVED_LOCATIONS_PER_VENDOR) {
        throw new VendorOpsError(
          400,
          'SAVED_LOCATIONS_LIMIT',
          `You can save up to ${MAX_SAVED_LOCATIONS_PER_VENDOR} reusable spots per business.`
        );
      }
      const { rows } = await tx.query(
        `INSERT INTO vendor_saved_locations (
           vendor_id, label, location_text, lat, lng, location_accuracy, location_note,
           usual_opens_at, usual_closes_at, created_by, updated_at
         )
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, now())
         ON CONFLICT (vendor_id, lower(btrim(label))) DO UPDATE
           SET location_text = EXCLUDED.location_text,
               lat = EXCLUDED.lat,
               lng = EXCLUDED.lng,
               location_accuracy = EXCLUDED.location_accuracy,
               location_note = EXCLUDED.location_note,
               usual_opens_at = EXCLUDED.usual_opens_at,
               usual_closes_at = EXCLUDED.usual_closes_at,
               updated_at = now()
         RETURNING *`,
        [
          authz.vendorId,
          label,
          locationText,
          coords.lat,
          coords.lng,
          locationAccuracy,
          locationNote,
          usualOpens,
          usualCloses,
          ctx.user.id
        ]
      );
      savedRow = rows[0];
    }

    await recordAuditLog(tx, {
      actorId: ctx.user.id,
      actorRole: verifiedAuthz.actorRole,
      vendorId: authz.vendorId,
      targetType: 'vendor_saved_locations',
      targetId: savedRow.id,
      action: editId ? 'vendor.saved_location.update' : 'vendor.saved_location.create',
      metadata: { label, location_accuracy: locationAccuracy }
    });

    const { rows: allRows } = await tx.query(
      `SELECT id, vendor_id, label, location_text, lat, lng, location_accuracy, location_note,
              usual_opens_at, usual_closes_at, last_used_at, use_count, updated_at
       FROM vendor_saved_locations
       WHERE vendor_id = $1
       ORDER BY last_used_at DESC NULLS LAST, use_count DESC, updated_at DESC
       LIMIT 40`,
      [authz.vendorId]
    );

    return {
      ok: true,
      vendor_id: authz.vendorId,
      saved_location: serializeSavedLocationRow(savedRow),
      saved_locations: allRows.map(serializeSavedLocationRow)
    };
  });
}

export async function deleteVendorSavedLocation(dbAdapter, { ctx, body }) {
  if (isWritePaused('owner')) {
    throw new VendorOpsError(503, 'WRITE_PAUSED', 'Saved location updates are temporarily paused for maintenance.');
  }
  const b = body && typeof body === 'object' ? body : {};
  const authz = await authorizeVendorTarget(ctx, b.vendor_id || b.truck_id, 'staff', dbAdapter);
  if (!authz.ok) {
    throw new VendorOpsError(authz.status, authz.code || 'FORBIDDEN', authz.error);
  }
  const id = typeof b.id === 'string' ? b.id.trim() : '';
  if (!UUID_RE.test(id)) {
    throw new VendorOpsError(400, 'INVALID_ID', 'Invalid saved location identifier.');
  }

  return withTransaction(dbAdapter, async tx => {
    const verifiedAuthz = await reverifyVendorMembershipInTx(tx, ctx, authz.vendorId, 'staff', {
      vendorLockMode: 'NO KEY UPDATE'
    });
    if (!verifiedAuthz.ok) {
      throw new VendorOpsError(verifiedAuthz.status, verifiedAuthz.code || 'FORBIDDEN', verifiedAuthz.error);
    }

    await tx.query("SELECT set_config('app.vendor_id', $1, true)", [authz.vendorId]);

    const { rows } = await tx.query(
      'DELETE FROM vendor_saved_locations WHERE id = $1 AND vendor_id = $2 RETURNING id, label',
      [id, authz.vendorId]
    );
    if (!rows.length) {
      throw new VendorOpsError(404, 'SAVED_LOCATION_NOT_FOUND', 'Saved spot was not found for this business.');
    }

    await recordAuditLog(tx, {
      actorId: ctx.user.id,
      actorRole: verifiedAuthz.actorRole,
      vendorId: authz.vendorId,
      targetType: 'vendor_saved_locations',
      targetId: id,
      action: 'vendor.saved_location.delete',
      metadata: { label: rows[0].label }
    });

    const { rows: remaining } = await tx.query(
      `SELECT id, vendor_id, label, location_text, lat, lng, location_accuracy, location_note,
              usual_opens_at, usual_closes_at, last_used_at, use_count, updated_at
       FROM vendor_saved_locations
       WHERE vendor_id = $1
       ORDER BY last_used_at DESC NULLS LAST, use_count DESC, updated_at DESC
       LIMIT 40`,
      [authz.vendorId]
    );

    return {
      ok: true,
      vendor_id: authz.vendorId,
      deleted_id: id,
      saved_locations: remaining.map(serializeSavedLocationRow)
    };
  });
}

/**
 * Recurring Mon–Sun Regular Weekly Hours (`POST /api/vendor/weekly-hours`) — `owner` permission required.
 */
export async function saveVendorRegularWeeklyHours(dbAdapter, { ctx, body, now = new Date() }) {
  if (isWritePaused('owner')) {
    throw new VendorOpsError(503, 'WRITE_PAUSED', 'Weekly schedule updates are temporarily paused for maintenance.');
  }
  const b = body && typeof body === 'object' ? body : {};
  const authz = await authorizeVendorTarget(ctx, b.vendor_id || b.truck_id, 'owner', dbAdapter);
  if (!authz.ok) {
    throw new VendorOpsError(authz.status, authz.code || 'FORBIDDEN', authz.error);
  }

  const clearAll = b.clear === true;
  let nextDaysPayload = null;
  if (!clearAll) {
    if (!b.days || typeof b.days !== 'object' || Array.isArray(b.days)) {
      throw new VendorOpsError(400, 'INVALID_WEEKLY_HOURS', 'Provide a days object mapping Mon–Sun to hours.');
    }
    for (const key of Object.keys(b.days)) {
      if (!WEEKDAY_SET.has(key)) {
        throw new VendorOpsError(400, 'INVALID_WEEKDAY', `Unsupported weekday key "${key}".`);
      }
      const entry = b.days[key];
      if (!entry || typeof entry !== 'object') {
        throw new VendorOpsError(400, 'INVALID_WEEKLY_HOURS', `Invalid schedule entry for ${key}.`);
      }
      if (entry.enabled === true) {
        const o = entry.opens === undefined || entry.opens === null || entry.opens === '' ? null : String(entry.opens).trim();
        const c = entry.closes === undefined || entry.closes === null || entry.closes === '' ? null : String(entry.closes).trim();
        if (!o || !c || !isValidTimeValue(o) || !isValidTimeValue(c)) {
          throw new VendorOpsError(
            400,
            'INVALID_WEEKLY_HOURS',
            `Enter both opening and closing times (HH:MM) for ${key}, or mark ${key} closed.`
          );
        }
      }
    }
    nextDaysPayload = normalizeRegularWeeklyHoursMap(b.days);
  }

  return withTransaction(dbAdapter, async tx => {
    const verifiedAuthz = await reverifyVendorMembershipInTx(tx, ctx, authz.vendorId, 'owner', {
      vendorLockMode: 'NO KEY UPDATE'
    });
    if (!verifiedAuthz.ok) {
      throw new VendorOpsError(verifiedAuthz.status, verifiedAuthz.code || 'FORBIDDEN', verifiedAuthz.error);
    }

    const { rows: vRows } = await tx.query(
      'SELECT canonical_name FROM vendors WHERE id = $1',
      [authz.vendorId]
    );
    const defaultName = vRows[0]?.canonical_name || authz.vendorId;

    await tx.query(
      `INSERT INTO owner_profiles (truck_id, display_name, regular_weekly_hours, updated_at)
       VALUES ($1, $2, $3::jsonb, now())
       ON CONFLICT (truck_id) DO UPDATE
         SET regular_weekly_hours = EXCLUDED.regular_weekly_hours,
             updated_at = now()`,
      [authz.vendorId, defaultName, nextDaysPayload ? JSON.stringify(nextDaysPayload) : null]
    );

    await recordAuditLog(tx, {
      actorId: ctx.user.id,
      actorRole: verifiedAuthz.actorRole,
      vendorId: authz.vendorId,
      targetType: 'owner_profiles',
      targetId: authz.vendorId,
      action: clearAll ? 'vendor.weekly_hours.clear' : 'vendor.weekly_hours.save',
      metadata: {
        enabled_days: nextDaysPayload ? WEEKDAY_ORDER.filter(d => nextDaysPayload[d]?.enabled) : []
      }
    });

    const readAuth = {
      vendorId: authz.vendorId,
      role: verifiedAuthz.actorRole,
      previewReadOnly: false,
      actOnBehalfActive: verifiedAuthz.actorRole === 'platform_admin',
      canMutate: true,
      canEditBusiness: true
    };

    return buildOperationsSnapshotInTx(tx, {
      vendorId: authz.vendorId,
      readAuth,
      ctx,
      now
    });
  });
}
