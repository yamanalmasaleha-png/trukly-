// HTTP Route Handlers for BiteShark Vendor Operations (`server/vendor-operations-routes.js`)
//
// Mounted via `isGovernanceApiPath(pathname)` in `server/admin-routes.js` so legacy
// `REGISTERED_DOMAIN_ROUTE_COUNT === 30` in `server/routes.js` remains untouched.
// All endpoints return Family A envelopes (`{ ok: true, ... }` / `{ error, code }`)
// with `Cache-Control: private, no-store, max-age=0`.

import { auth } from '@biteshark/runtime-adapter';
import { loadAccessContext } from '../lib/authz.js';
import { SessionEligibilityError } from '../lib/db-tx.js';
import { recordDiagnosticEvent } from '../lib/diagnostics.js';
import {
  VendorOpsError,
  loadVendorOperationsSnapshot,
  publishVendorCheckin,
  transitionVendorServiceStatus,
  listVendorSavedLocations,
  upsertVendorSavedLocation,
  deleteVendorSavedLocation,
  saveVendorRegularWeeklyHours
} from '../lib/vendor-operations.js';

export const VENDOR_OPERATIONS_PATHS = new Set([
  '/api/vendor/operations',
  '/api/vendor/checkin',
  '/api/vendor/service-status',
  '/api/vendor/saved-locations',
  '/api/vendor/saved-locations/delete',
  '/api/vendor/weekly-hours'
]);

function resolveNow(req) {
  if (req && req._testNow instanceof Date) return req._testNow;
  if (req && req._now instanceof Date) return req._now;
  return new Date();
}

export async function handleVendorOperationsRoute({
  pathname,
  method,
  req,
  query,
  body,
  dbAdapter,
  sendJson
}) {
  const ctx = await loadAccessContext(req, auth, dbAdapter);
  const now = resolveNow(req);
  if (!ctx.authenticated) {
    return sendJson(401, { error: 'Sign in to manage vendor operations.', code: 'AUTH_REQUIRED' });
  }

  try {
    if (pathname === '/api/vendor/operations') {
      if (method !== 'GET') {
        return sendJson(405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' }, { Allow: 'GET' });
      }
      const vendorId = typeof query?.vendor_id === 'string' ? query.vendor_id : query?.truck_id;
      const snapshot = await loadVendorOperationsSnapshot(dbAdapter, { ctx, vendorId, now });
      return sendJson(200, snapshot);
    }

    if (pathname === '/api/vendor/checkin') {
      if (method !== 'POST') {
        return sendJson(405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' }, { Allow: 'POST' });
      }
      const snapshot = await publishVendorCheckin(dbAdapter, { ctx, body, now });
      return sendJson(200, snapshot);
    }

    if (pathname === '/api/vendor/service-status') {
      if (method !== 'POST') {
        return sendJson(405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' }, { Allow: 'POST' });
      }
      const snapshot = await transitionVendorServiceStatus(dbAdapter, { ctx, body, now });
      return sendJson(200, snapshot);
    }

    if (pathname === '/api/vendor/saved-locations') {
      if (method === 'GET') {
        const vendorId = typeof query?.vendor_id === 'string' ? query.vendor_id : query?.truck_id;
        const result = await listVendorSavedLocations(dbAdapter, { ctx, vendorId });
        return sendJson(200, result);
      }
      if (method === 'POST') {
        const result = await upsertVendorSavedLocation(dbAdapter, { ctx, body });
        return sendJson(200, result);
      }
      return sendJson(405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' }, { Allow: 'GET, POST' });
    }

    if (pathname === '/api/vendor/saved-locations/delete') {
      if (method !== 'POST') {
        return sendJson(405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' }, { Allow: 'POST' });
      }
      const result = await deleteVendorSavedLocation(dbAdapter, { ctx, body });
      return sendJson(200, result);
    }

    if (pathname === '/api/vendor/weekly-hours') {
      if (method !== 'POST') {
        return sendJson(405, { error: 'Method not allowed.', code: 'METHOD_NOT_ALLOWED' }, { Allow: 'POST' });
      }
      const snapshot = await saveVendorRegularWeeklyHours(dbAdapter, { ctx, body, now });
      return sendJson(200, snapshot);
    }

    return sendJson(404, { error: 'Not found.', code: 'NOT_FOUND' });
  } catch (err) {
    if (err instanceof SessionEligibilityError || err?.isSessionEligibilityError) {
      const status = err.status === 403 ? 403 : 401;
      return sendJson(status, {
        error: err.message || 'Sign in is required.',
        code: err.code || (status === 403 ? 'AGE_ASSESSMENT_REQUIRED' : 'SESSION_REVOKED'),
        ...(status === 403 ? { requires_age_assessment: true } : {})
      });
    }
    if (err instanceof VendorOpsError || err?.isVendorOpsError) {
      return sendJson(err.status || 400, {
        error: err.message || 'Vendor operation could not be completed.',
        code: err.code || 'VENDOR_OPS_ERROR'
      });
    }

    await recordDiagnosticEvent(dbAdapter, {
      emittingComponent: 'api',
      trustLevel: 'server_authoritative',
      featureKey: pathname.includes('weekly-hours') ? 'vendor_schedules' : 'vendor_publishing',
      operationName: `vendor_ops_${method.toLowerCase()}`,
      routeTemplate: pathname,
      httpMethod: method,
      httpStatus: 503,
      severity: 'error',
      errorCode: 'VENDOR_OPS_UNAVAILABLE',
      sanitizedMessage: 'Vendor operations handler encountered a database or runtime failure.',
      userImpact: 'Vendor operational update did not save.',
      retryable: true,
      outcomeState: 'failed'
    }).catch(() => {});

    return sendJson(503, {
      error: 'Vendor operations service is temporarily unavailable. Your public listing was not changed — please try again.',
      code: 'VENDOR_OPS_UNAVAILABLE'
    });
  }
}
