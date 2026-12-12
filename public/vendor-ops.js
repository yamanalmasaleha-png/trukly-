/* BiteShark Vendor Operations Companion (`public/vendor-ops.js`)
 *
 * Implements the 4-area mobile-first daily operations experience (`Today`, `Schedule`,
 * `Customers`, `Business`), simplified GPS/saved/manual check-in (`Go live on BiteShark`),
 * daily service lifecycle transitions, saved locations, regular weekly hours, decoupled
 * catering availability, and canonical customer listing preview.
 *
 * Exposes a single namespaced browser global: `window.bitesharkVendorOps`.
 */
(function () {
  'use strict';

  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  var TAB_ORDER = ['today', 'schedule', 'customers', 'business'];
  var WEEKDAYS = [
    { key: 'Mon', label: 'Monday' },
    { key: 'Tue', label: 'Tuesday' },
    { key: 'Wed', label: 'Wednesday' },
    { key: 'Thu', label: 'Thursday' },
    { key: 'Fri', label: 'Friday' },
    { key: 'Sat', label: 'Saturday' },
    { key: 'Sun', label: 'Sunday' }
  ];

  // Curated Sonoma County public plazas, corridors & hubs for instant offline-safe quick-pick
  var SONOMA_KNOWN_SPOTS = [
    { label: 'Courthouse Square · Santa Rosa', location_text: 'Courthouse Square, Downtown Santa Rosa', lat: 38.4404, lng: -122.7141 },
    { label: 'Sebastopol Rd Corridor · Santa Rosa', location_text: 'Sebastopol Rd, Roseland, Santa Rosa', lat: 38.4268, lng: -122.7318 },
    { label: 'Railroad Square · Santa Rosa', location_text: '4th & Wilson St, Railroad Square, Santa Rosa', lat: 38.4381, lng: -122.7219 },
    { label: 'The Barlow · Sebastopol', location_text: '6770 McKinley St, The Barlow, Sebastopol', lat: 38.4036, lng: -122.8208 },
    { label: 'Downtown Petaluma · Putnam Plaza', location_text: 'Petaluma Blvd N, Downtown Petaluma', lat: 38.2338, lng: -122.6407 },
    { label: 'Sonoma Plaza · Sonoma', location_text: '453 First St E, Sonoma Plaza, Sonoma', lat: 38.2919, lng: -122.458 },
    { label: 'Healdsburg Plaza · Healdsburg', location_text: 'Matheson St & Plaza St, Healdsburg', lat: 38.6105, lng: -122.8692 },
    { label: 'City Center Plaza · Rohnert Park', location_text: '500 City Center Dr, Rohnert Park', lat: 38.3474, lng: -122.7042 },
    { label: 'La Plaza Park · Cotati', location_text: 'Old Redwood Hwy & W Sierra Ave, Cotati', lat: 38.3278, lng: -122.7072 },
    { label: 'Windsor Town Green · Windsor', location_text: '701 McClelland Dr, Windsor Town Green', lat: 38.5474, lng: -122.8164 }
  ];

  var state = {
    activeTab: 'today',
    snapshot: null,
    loading: false,
    loadError: null,
    isOffline: typeof navigator !== 'undefined' && navigator.onLine === false,
    guestOrUnlinkedMode: null, // null | 'unauthenticated' | 'no_membership'
    checkin: {
      inFlight: false,
      mode: 'serving_now',
      selectedSavedId: null,
      hasCoords: false,
      lat: null,
      lng: null,
      miniMap: null,
      miniMarker: null
    },
    quickHoursInFlight: false,
    lifecycleInFlight: false,
    savedSpotInFlight: false,
    weeklyInFlight: false,
    autoOpenedCheckinFromQuery: false,
    lastLoadedAtMs: 0,
    uncertainMutation: null // { kind: 'checkin'|'service_status', startedAtMs, vendorId, expected }
  };

  function vEsc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function format12h(hhmm) {
    if (!hhmm || typeof hhmm !== 'string') return '';
    var m = /^([01]\d|2[0-3]):([0-5]\d)/.exec(hhmm.trim());
    if (!m) return hhmm;
    var h = Number(m[1]);
    var min = Number(m[2]);
    var ampm = h >= 12 ? 'PM' : 'AM';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return min === 0 ? h12 + ':00 ' + ampm : h12 + ':' + String(min).padStart(2, '0') + ' ' + ampm;
  }

  function formatPacificTimeFromIso(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        hour: 'numeric',
        minute: '2-digit'
      }).format(d);
    } catch (_e) {
      return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }
  }

  function formatPacificLongDate(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return 'Today in Sonoma County';
    var parts = isoDate.split('-').map(Number);
    var dt = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2], 12, 0, 0));
    try {
      return new Intl.DateTimeFormat('en-US', {
        timeZone: 'UTC',
        weekday: 'long',
        month: 'short',
        day: 'numeric'
      }).format(dt);
    } catch (_e) {
      return isoDate;
    }
  }

  function formatRemainingDuration(mins) {
    if (mins == null || !Number.isFinite(mins) || mins <= 0) return '';
    if (mins < 60) return mins + 'm left';
    var h = Math.floor(mins / 60);
    var m = mins % 60;
    return m > 0 ? h + 'h ' + m + 'm left' : h + 'h left';
  }

  function parseHHMMMinutes(hhmm) {
    if (!hhmm || typeof hhmm !== 'string') return null;
    var m = /^([01]\d|2[0-3]):([0-5]\d)/.exec(hhmm.trim());
    if (!m) return null;
    return Number(m[1]) * 60 + Number(m[2]);
  }

  function currentPacificMinutesNow() {
    try {
      var parts = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/Los_Angeles',
        hour12: false,
        hour: '2-digit',
        minute: '2-digit'
      }).formatToParts(new Date());
      var hh = 0;
      var mm = 0;
      parts.forEach(function (p) {
        if (p.type === 'hour') hh = Number(p.value) % 24;
        if (p.type === 'minute') mm = Number(p.value);
      });
      return hh * 60 + mm;
    } catch (_e) {
      var d = new Date();
      return d.getHours() * 60 + d.getMinutes();
    }
  }

  function findMatchingSpotCoords(locationText, snap) {
    var needle = String(locationText || '').trim().toLowerCase();
    if (!needle) return null;
    var saved = (snap && Array.isArray(snap.saved_locations) ? snap.saved_locations : []);
    for (var i = 0; i < saved.length; i++) {
      var s = saved[i];
      if (
        s.has_coordinates &&
        Number.isFinite(Number(s.lat)) &&
        Number.isFinite(Number(s.lng)) &&
        (String(s.location_text || '').trim().toLowerCase() === needle ||
          String(s.label || '').trim().toLowerCase() === needle)
      ) {
        return { lat: Number(s.lat), lng: Number(s.lng), savedId: s.id || null };
      }
    }
    for (var j = 0; j < SONOMA_KNOWN_SPOTS.length; j++) {
      var k = SONOMA_KNOWN_SPOTS[j];
      if (
        String(k.location_text || '').trim().toLowerCase() === needle ||
        String(k.label || '').trim().toLowerCase() === needle
      ) {
        return { lat: k.lat, lng: k.lng, savedId: null };
      }
    }
    return null;
  }

  function currentVendorId() {
    if (state.snapshot && state.snapshot.vendor_id) return state.snapshot.vendor_id;
    var sel = document.getElementById('ownerTruckSelect');
    if (sel && sel.value) return sel.value;
    if (typeof getActiveOwnerTruckId === 'function') {
      var activeId = getActiveOwnerTruckId();
      if (activeId) return activeId;
    }
    if (typeof ownerTruckId === 'string' && ownerTruckId) return ownerTruckId;
    return '';
  }

  async function vopsFetchJson(url, opts) {
    var options = opts || {};
    var method = String(options.method || 'GET').toUpperCase();
    var isWrite = method !== 'GET' && method !== 'HEAD';
    var preSendOffline = typeof navigator !== 'undefined' && navigator.onLine === false;
    var diag = window.bitesharkDiagnostics;

    if (diag && typeof diag.fetchJsonBounded === 'function') {
      var bounded = await diag.fetchJsonBounded(url, {
        method: method,
        isWrite: isWrite,
        timeoutMs: options.timeoutMs || (isWrite ? 12000 : 10000),
        featureKey: 'vendor_publishing',
        operationName: options.operationName || undefined,
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { Accept: 'application/json' },
        body: options.body
      });

      if (bounded.ok && bounded.data && bounded.data.ok !== false) {
        return { ok: true, status: bounded.status, data: bounded.data, correlationId: bounded.correlationId || null };
      }

      if (bounded.status > 0 && !bounded.uncertainWrite) {
        return {
          ok: false,
          status: bounded.status,
          code: (bounded.data && bounded.data.code) || 'HTTP_' + bounded.status,
          error:
            (bounded.data && bounded.data.error) ||
            bounded.errorMessage ||
            'Could not complete vendor update (HTTP ' + bounded.status + ').',
          correlationId: bounded.correlationId || null,
          preSendOffline: false,
          transportDrop: false
        };
      }

      return {
        ok: false,
        status: bounded.status || 0,
        code: bounded.timedOut ? 'REQUEST_TIMEOUT' : 'NETWORK_ERROR',
        error:
          preSendOffline
            ? 'You are offline — your public listing has not been updated. Reconnect and try again.'
            : 'Could not reach BiteShark right now. Your public listing has not been updated — check your reception and try again.',
        correlationId: bounded.correlationId || null,
        preSendOffline: preSendOffline,
        transportDrop: !preSendOffline,
        uncertainWrite: Boolean(bounded.uncertainWrite || (!preSendOffline && isWrite))
      };
    }

    var headers = { Accept: 'application/json' };
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    try {
      var res = await fetch(url, {
        method: method,
        credentials: 'same-origin',
        cache: 'no-store',
        headers: headers,
        body: options.body !== undefined ? JSON.stringify(options.body) : undefined
      });
      var data = await res.json().catch(function () {
        return null;
      });
      if (!res.ok || !data || data.ok === false) {
        return {
          ok: false,
          status: res.status,
          code: (data && data.code) || 'HTTP_' + res.status,
          error: (data && data.error) || 'Could not complete vendor update (HTTP ' + res.status + ').',
          correlationId: res.headers.get('X-Correlation-Id') || (data && data.correlation_id) || null
        };
      }
      return { ok: true, status: res.status, data: data };
    } catch (_netErr) {
      return {
        ok: false,
        status: 0,
        code: 'NETWORK_ERROR',
        error:
          'Could not reach BiteShark right now. Your public listing has not been updated — check your reception and try again.',
        correlationId: null,
        preSendOffline: preSendOffline,
        transportDrop: !preSendOffline,
        uncertainWrite: Boolean(!preSendOffline && isWrite)
      };
    }
  }

  /**
   * Reconciles a mid-flight transport drop or timeout on a vendor write against authoritative
   * server state (`GET /api/vendor/operations`) so we never falsely claim a committed check-in failed,
   * nor falsely claim failure when the outcome is genuinely unknown.
   */
  async function reconcileUncertainMutation(vendorId, matcherFn) {
    var url = '/api/vendor/operations' + (vendorId ? '?vendor_id=' + encodeURIComponent(vendorId) : '');
    var probe = await vopsFetchJson(url, { timeoutMs: 5000, operationName: 'vendor.reconcile_write' });
    if (!probe.ok || !probe.data) {
      return { state: 'uncertain', snapshot: null };
    }
    if (typeof matcherFn === 'function' && matcherFn(probe.data)) {
      return { state: 'committed', snapshot: probe.data };
    }
    return { state: 'uncommitted', snapshot: probe.data };
  }

  function relocateInjectedRoleCards() {
    var bizGrid = document.getElementById('vopsBusinessGrid');
    if (bizGrid) {
      var photoCard = bizGrid.querySelector('.photo-manager');
      var teamCard = document.getElementById('ownerTeamCard');
      var supCard = document.getElementById('ownerSupportCard');
      var modCard = document.getElementById('ownerModerationCard');
      if (teamCard) {
        var afterProfileRef = photoCard || supCard || modCard || null;
        if (teamCard.parentNode !== bizGrid || teamCard.nextElementSibling !== afterProfileRef) {
          bizGrid.insertBefore(teamCard, afterProfileRef);
        }
      }
      if (supCard) {
        if (supCard.parentNode !== bizGrid || (modCard && supCard.nextElementSibling !== modCard)) {
          bizGrid.insertBefore(supCard, modCard || null);
        }
      }
    }
    var mktHost = document.getElementById('vopsCustomersMarketingHost');
    var mktCard = document.getElementById('ownerMarketingCard');
    if (mktHost && mktCard && mktCard.parentNode !== mktHost) {
      mktHost.appendChild(mktCard);
    }
    var rNotice = document.getElementById('ownerRestrictionNotice');
    var tabsBar = document.getElementById('vendorOpsTabs');
    if (rNotice && tabsBar && tabsBar.parentNode && rNotice.parentNode !== tabsBar.parentNode) {
      tabsBar.parentNode.insertBefore(rNotice, tabsBar);
    }
  }

  function switchTab(tabName, opts) {
    var options = opts || {};
    var normalized = TAB_ORDER.indexOf(tabName) >= 0 ? tabName : 'today';
    var changed = state.activeTab !== normalized;
    state.activeTab = normalized;
    relocateInjectedRoleCards();

    TAB_ORDER.forEach(function (t) {
      var btn = document.getElementById('vopsTabBtn' + t.charAt(0).toUpperCase() + t.slice(1));
      var panel = document.getElementById('vopsPanel' + t.charAt(0).toUpperCase() + t.slice(1));
      var isActive = t === normalized;
      if (btn) {
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
        btn.tabIndex = isActive ? 0 : -1;
        if (options.focusTab && isActive) {
          btn.focus();
        }
      }
      if (panel) {
        panel.hidden = !isActive;
      }
    });

    if (changed && !options.preserveScroll) {
      var os = document.getElementById('ownerScreen');
      if (os) os.scrollTop = 0;
    }

    if (options.syncHash !== false) {
      try {
        var ownerEl = document.getElementById('ownerScreen');
        if (ownerEl && ownerEl.classList.contains('active') && window.location.pathname === '/vendor') {
          var nextHash = normalized === 'today' ? '' : '#vendor-' + normalized;
          if (window.location.hash !== nextHash && window.history && typeof window.history.replaceState === 'function') {
            window.history.replaceState(null, '', window.location.pathname + window.location.search + nextHash);
          }
        }
      } catch (_e) {}
    }

    if (normalized === 'customers') {
      var kp = document.getElementById('kitchenPanel');
      if (kp) kp.hidden = false;
      if (state.snapshot && !state.snapshot.preview_read_only && typeof window.loadKitchen === 'function') {
        window.loadKitchen();
      }
    }
  }

  function bindTabKeyboardNavigation() {
    var tabsEl = document.getElementById('vendorOpsTabs');
    if (!tabsEl || tabsEl.dataset.vopsBound === '1') return;
    tabsEl.dataset.vopsBound = '1';
    tabsEl.addEventListener('keydown', function (ev) {
      var idx = TAB_ORDER.indexOf(state.activeTab);
      if (idx < 0) idx = 0;
      var nextIdx = -1;
      if (ev.key === 'ArrowRight') nextIdx = (idx + 1) % TAB_ORDER.length;
      else if (ev.key === 'ArrowLeft') nextIdx = (idx - 1 + TAB_ORDER.length) % TAB_ORDER.length;
      else if (ev.key === 'Home') nextIdx = 0;
      else if (ev.key === 'End') nextIdx = TAB_ORDER.length - 1;
      if (nextIdx >= 0) {
        ev.preventDefault();
        switchTab(TAB_ORDER[nextIdx], { focusTab: true });
      }
    });
  }

  function openModalById(id, initialFocusSelector, onCloseFn) {
    if (typeof window.openAppModal === 'function') {
      window.openAppModal(id, {
        initialFocusSelector: initialFocusSelector,
        onClose: onCloseFn
      });
      return;
    }
    var el = document.getElementById(id);
    if (el) el.classList.add('show');
  }

  function closeModalById(id) {
    if (typeof window.closeAppModal === 'function') {
      window.closeAppModal(id);
      return;
    }
    var el = document.getElementById(id);
    if (el) el.classList.remove('show');
  }

  function syncBodyScreenClass(screenName) {
    var isOwner = screenName === 'owner';
    if (document.body) {
      document.body.classList.toggle('vops-screen-active', isOwner);
    }
  }

  function syncSnapshotIntoCatalog(listing) {
    if (!listing || !listing.id) return;
    try {
      if (typeof trucks !== 'undefined' && Array.isArray(trucks)) {
        var idx = trucks.findIndex(function (t) {
          return t && t.id === listing.id;
        });
        if (idx >= 0) {
          var prevDist = trucks[idx].distance;
          trucks[idx] = Object.assign({}, trucks[idx], listing, {
            distance: listing.distance != null ? listing.distance : prevDist
          });
        }
        if (typeof applyFilters === 'function') {
          applyFilters();
        }
      }
    } catch (_e) {}
  }

  function renderHeaderFromSnapshot(snap) {
    var biz = snap.business || {};
    var live = snap.live_service || {};
    var titleEl = document.getElementById('ownerTitle');
    var subEl = document.getElementById('ownerSubtitle');
    var logoEl = document.getElementById('ownerLogo');
    var pinEl = document.getElementById('ownerPinEmoji');
    var kickerEl = document.getElementById('vopsIdentityKicker');
    var pillEl = document.getElementById('ownerStatusPill');
    var singleBadge = document.getElementById('vopsSingleBusinessBadge');
    var selEl = document.getElementById('ownerTruckSelect');
    var pagerVendorEl = document.getElementById('pagerVendor');

    if (titleEl) titleEl.textContent = biz.name || snap.vendor_id;
    if (subEl) subEl.textContent = (biz.cuisine ? biz.cuisine + ' · ' : '') + (biz.city || 'Sonoma County');
    if (logoEl) logoEl.textContent = biz.emoji || '🌮';
    if (pinEl) pinEl.textContent = biz.emoji || '🌮';
    if (pagerVendorEl) pagerVendorEl.value = biz.name || snap.vendor_id;

    var roleText =
      snap.role === 'owner'
        ? 'VENDOR OWNER'
        : snap.role === 'staff'
          ? 'VENDOR STAFF'
          : snap.act_on_behalf_active
            ? 'ADMIN · ACTING ON BEHALF'
            : 'ADMIN READ-ONLY PREVIEW';
    if (kickerEl) kickerEl.textContent = roleText;

    // Single-business vendor avoids redundant dropdown; multi-business vendor gets fast switcher
    var memberships = Array.isArray(snap.memberships) ? snap.memberships : [];
    if (selEl && singleBadge) {
      if (snap.preview_read_only) {
        singleBadge.hidden = false;
        singleBadge.textContent = 'Read-Only Preview';
        selEl.innerHTML = '<option value="' + vEsc(snap.vendor_id) + '">' + vEsc(biz.name || snap.vendor_id) + '</option>';
        selEl.value = snap.vendor_id;
        selEl.hidden = true;
      } else if (memberships.length === 1 && snap.role !== 'platform_admin') {
        singleBadge.hidden = false;
        singleBadge.textContent = snap.role === 'owner' ? 'Owner' : 'Team staff';
        selEl.innerHTML =
          '<option value="' +
          vEsc(memberships[0].vendor_id) +
          '">' +
          vEsc(memberships[0].canonical_name || biz.name) +
          '</option>';
        selEl.value = memberships[0].vendor_id;
        selEl.hidden = true;
      } else if (memberships.length > 1) {
        singleBadge.hidden = true;
        selEl.hidden = false;
        selEl.disabled = false;
        selEl.innerHTML = memberships
          .map(function (m) {
            return (
              '<option value="' +
              vEsc(m.vendor_id) +
              '">' +
              vEsc(m.canonical_name || m.vendor_id) +
              ' (' +
              vEsc(m.role) +
              ')</option>'
            );
          })
          .join('');
        selEl.value = snap.vendor_id;
      } else {
        singleBadge.hidden = true;
        selEl.hidden = false;
      }
    }

    if (pillEl) {
      pillEl.className = 'status-pill';
      if (live.status_key === 'live_serving') {
        pillEl.textContent = '● Live & serving';
      } else if (live.status_key === 'scheduled_not_checked_in') {
        pillEl.textContent = '● Scheduled open';
      } else if (live.status_key === 'opening_soon' || live.status_key === 'scheduled_opening_later') {
        pillEl.textContent = '◐ Opening later today';
        pillEl.classList.add('is-warn');
      } else if (live.status_key === 'paused') {
        pillEl.textContent = '⏸ Service paused';
        pillEl.classList.add('is-warn');
      } else if (live.status_key === 'sold_out') {
        pillEl.textContent = '🚫 Sold out today';
        pillEl.classList.add('is-alert');
      } else if (live.status_key === 'ended') {
        pillEl.textContent = '○ Ended for today';
        pillEl.classList.add('is-inactive');
      } else if (live.status_key === 'location_expired') {
        pillEl.textContent = '⌛ Check-in expired';
        pillEl.classList.add('is-warn');
      } else {
        pillEl.textContent = '○ Not serving';
        pillEl.classList.add('is-inactive');
      }
    }
  }

  function renderSyncAndOfflineBanner() {
    var banner = document.getElementById('vopsSyncBanner');
    if (!banner) return;
    if (state.isOffline) {
      banner.hidden = false;
      banner.className = 'bs-feedback-banner bs-tone-warn';
      banner.innerHTML =
        '<strong>Offline — no internet connection.</strong> Any status shown below is from your last sync. Check-ins and changes require a connection before your public BiteShark listing updates.';
      return;
    }
    if (state.loadError) {
      banner.hidden = false;
      banner.className = 'bs-feedback-banner bs-tone-err';
      banner.innerHTML =
        '<strong>Could not refresh vendor status:</strong> ' +
        vEsc(state.loadError) +
        ' <button type="button" class="secondary vops-inline-btn" style="margin-left:8px;min-height:38px!important;padding:5px 11px!important" onclick="window.bitesharkVendorOps.refresh()">Retry now</button>';
      return;
    }
    if (state.snapshot && state.snapshot.write_paused) {
      banner.hidden = false;
      banner.className = 'bs-feedback-banner bs-tone-warn';
      banner.innerHTML =
        '<strong>Maintenance mode:</strong> Vendor publishing updates are temporarily paused. Your existing public listing remains visible.';
      return;
    }
    banner.hidden = true;
    banner.innerHTML = '';
  }

  function renderGuestOrNonVendorState(mode) {
    state.guestOrUnlinkedMode = mode;
    var heroCard = document.getElementById('vopsTodayServiceCard');
    var dateLbl = document.getElementById('vopsTodayDateLabel');
    var stateBadge = document.getElementById('vopsLiveStateBadge');
    var headline = document.getElementById('vopsTodayHeadline');
    var lead = document.getElementById('vopsTodayLead');
    var details = document.getElementById('vopsActiveDetails');
    var primaryArea = document.getElementById('vopsPrimaryActionArea');
    var liveControls = document.getElementById('vopsLiveControlsArea');
    var hoursCard = document.getElementById('vopsTodayHoursCard');
    var previewCard = document.getElementById('vopsListingPreviewCard');

    if (heroCard) heroCard.className = 'owner-card vops-hero-card';
    if (details) {
      details.hidden = true;
      details.innerHTML = '';
    }
    if (liveControls) {
      liveControls.hidden = true;
      liveControls.innerHTML = '';
    }
    if (hoursCard) hoursCard.hidden = true;
    if (previewCard) previewCard.hidden = true;

    if (mode === 'unauthenticated') {
      if (dateLbl) dateLbl.textContent = 'VENDOR OPERATIONS COMPANION';
      if (stateBadge) {
        stateBadge.className = 'vops-state-badge';
        stateBadge.textContent = 'Sign in required';
      }
      if (headline) headline.textContent = 'Open BiteShark. Tell customers where you’re serving.';
      if (lead) {
        lead.textContent =
          'Sign in with your verified vendor owner or staff account to check in, publish today’s hours, run your pickup pager queue, and review event inquiries.';
      }
      if (primaryArea) {
        primaryArea.innerHTML =
          '<div class="vops-btn-row">' +
          '<a class="primary vops-checkin-cta" style="text-decoration:none" href="/login.html?next=%2Fvendor">Sign in to Vendor Hub →</a>' +
          '<button type="button" class="secondary vops-inline-btn" onclick="window.bitesharkWelcome&&window.bitesharkWelcome.openVendorIntro({focusHeading:true})">Claim or add a food business</button>' +
          '</div>';
      }
    } else {
      if (dateLbl) dateLbl.textContent = 'NO LINKED FOOD BUSINESS YET';
      if (stateBadge) {
        stateBadge.className = 'vops-state-badge';
        stateBadge.textContent = 'Customer account';
      }
      if (headline) headline.textContent = 'Link your Sonoma County food business';
      if (lead) {
        lead.textContent =
          'Your account is signed in, but isn’t connected to an approved vendor listing yet. Claim an existing directory spot, submit a new food business, or redeem a staff email invitation.';
      }
      if (primaryArea) {
        primaryArea.innerHTML =
          '<div class="vops-btn-row">' +
          '<button type="button" class="primary vops-checkin-cta" onclick="window.bitesharkWelcome&&window.bitesharkWelcome.openVendorIntro({focusHeading:true})">Claim or add my business →</button>' +
          '<button type="button" class="secondary vops-inline-btn" onclick="showScreen(\'discover\')">Back to food map</button>' +
          '</div>';
      }
    }
  }

  function renderTodayPanel(snap) {
    state.guestOrUnlinkedMode = null;
    var heroCard = document.getElementById('vopsTodayServiceCard');
    var dateLbl = document.getElementById('vopsTodayDateLabel');
    var stateBadge = document.getElementById('vopsLiveStateBadge');
    var headline = document.getElementById('vopsTodayHeadline');
    var lead = document.getElementById('vopsTodayLead');
    var details = document.getElementById('vopsActiveDetails');
    var primaryArea = document.getElementById('vopsPrimaryActionArea');
    var liveControls = document.getElementById('vopsLiveControlsArea');
    var hoursCard = document.getElementById('vopsTodayHoursCard');
    var hoursVal = document.getElementById('vopsTodayHoursValue');
    var hoursSub = document.getElementById('vopsTodayHoursSub');
    var editHoursBtn = document.getElementById('vopsEditTodayHoursBtn');
    var previewCard = document.getElementById('vopsListingPreviewCard');
    var cardMount = document.getElementById('vopsCanonicalCardMount');
    var pagerMeta = document.getElementById('vopsShortcutPagerMeta');
    var pagerBtn = document.getElementById('vopsShortcutPager');
    var inqMeta = document.getElementById('vopsShortcutInquiriesMeta');
    var inqBtn = document.getElementById('vopsShortcutInquiries');
    var custBadge = document.getElementById('vopsCustomersBadge');

    if (hoursCard) hoursCard.hidden = false;
    if (previewCard) previewCard.hidden = false;

    var live = snap.live_service || {};
    var statusKey = live.status_key || 'not_serving';
    var canMutate = Boolean(snap.can_mutate && !snap.preview_read_only);
    var disAttr = canMutate ? '' : ' disabled title="Read-only mode"';

    if (dateLbl) {
      dateLbl.textContent = formatPacificLongDate(snap.pacific_today).toUpperCase() + ' · PACIFIC TIME';
    }

    var detailRows = [];
    if (live.location && (live.has_active_checkin || statusKey === 'scheduled_not_checked_in' || statusKey === 'scheduled_opening_later')) {
      detailRows.push(
        '<div class="vops-detail-row"><span>Public location</span><strong>📍 ' +
          vEsc(live.location) +
          (live.coordinates_confirmed ? ' <small style="color:#164E35">(✓ Map pin)</small>' : ' <small>(Text address)</small>') +
          '</strong></div>'
      );
    }
    if (live.location_note) {
      detailRows.push(
        '<div class="vops-detail-row"><span>Spot note</span><strong>' + vEsc(live.location_note) + '</strong></div>'
      );
    }
    if (live.opens_at || live.closes_at) {
      var hrsStr =
        live.opens_at && live.closes_at
          ? format12h(live.opens_at) + ' – ' + format12h(live.closes_at)
          : live.closes_at
            ? 'Until ' + format12h(live.closes_at)
            : 'From ' + format12h(live.opens_at);
      var remStr = formatRemainingDuration(live.remaining_minutes);
      var inlineEditBtn =
        canMutate && statusKey === 'live_serving'
          ? ' <button type="button" class="vops-inline-text-action" onclick="window.bitesharkVendorOps.openHoursModal()">Edit</button>'
          : '';
      detailRows.push(
        '<div class="vops-detail-row"><span>Today’s hours</span><strong>' +
          vEsc(hrsStr) +
          (statusKey === 'live_serving'
            ? ' <span id="vopsLiveRemainingText">' + (remStr ? '(' + vEsc(remStr) + ')' : '') + '</span>'
            : '') +
          inlineEditBtn +
          '</strong></div>'
      );
    }
    if (live.observed_at) {
      var updFmt = formatPacificTimeFromIso(live.observed_at);
      var expFmt = live.expires_at ? formatPacificTimeFromIso(live.expires_at) : '';
      detailRows.push(
        '<div class="vops-detail-row"><span>Last confirmed</span><span>' +
          vEsc(updFmt) +
          (expFmt && live.has_active_checkin ? ' · Auto-expires ' + vEsc(expFmt) : '') +
          '</span></div>'
      );
    }

    if (heroCard) {
      heroCard.className =
        'owner-card vops-hero-card' +
        (statusKey === 'live_serving'
          ? ' is-live'
          : statusKey === 'paused' || statusKey === 'opening_soon' || statusKey === 'scheduled_opening_later'
            ? ' is-paused'
            : statusKey === 'sold_out'
              ? ' is-soldout'
              : '');
    }

    if (statusKey === 'live_serving') {
      if (stateBadge) {
        stateBadge.className = 'vops-state-badge is-live';
        stateBadge.textContent = '● Live & serving now';
      }
      if (headline) headline.textContent = 'You’re live at ' + (live.location || 'your spot');
      if (lead) {
        lead.textContent =
          'Customers see your business as Open right now on BiteShark.' +
          (!snap.business.is_publicly_visible ? ' (Note: listing is currently hidden by platform moderation.)' : '');
      }
      if (details) {
        details.hidden = detailRows.length === 0;
        details.innerHTML = detailRows.join('');
      }
      if (primaryArea) {
        primaryArea.hidden = true;
        primaryArea.innerHTML = '';
      }
      if (liveControls) {
        liveControls.hidden = false;
        liveControls.innerHTML =
          '<div class="vops-controls-group is-routine" role="group" aria-label="Routine service updates">' +
          '<button type="button" class="primary"' + disAttr + ' id="vopsChangeSpotBtn" onclick="window.bitesharkVendorOps.openCheckinModal({relocate:true})">📍 Change location</button>' +
          '<button type="button" class="secondary"' + disAttr + ' id="vopsChangeHoursBtn" onclick="window.bitesharkVendorOps.openHoursModal()">🕒 Change hours</button>' +
          '<button type="button" class="secondary" id="vopsShareSpotBtn" data-rx-allow-readonly="1" onclick="shareOwnerLocation()">📤 Share location</button>' +
          '</div>' +
          '<div class="vops-controls-group is-consequential" role="group" aria-label="Service status changes">' +
          '<span class="vops-controls-group-label">Service status</span>' +
          '<div class="vops-controls-status-row">' +
          '<button type="button" class="secondary vops-btn-warn"' + disAttr + ' id="vopsPauseServiceBtn" onclick="window.bitesharkVendorOps.transitionServiceStatus(\'pause\')">⏸ Pause service</button>' +
          '<button type="button" class="secondary vops-btn-warn"' + disAttr + ' id="vopsSoldOutBtn" onclick="window.bitesharkVendorOps.transitionServiceStatus(\'sold_out\')">🚫 Sold out</button>' +
          '<button type="button" class="secondary vops-btn-danger-outline vops-end-btn-separated"' + disAttr + ' id="vopsEndServiceBtn" onclick="window.bitesharkVendorOps.openEndServiceModal()">⏹ End today’s service</button>' +
          '</div>' +
          '</div>';
      }
    } else if (statusKey === 'paused' || statusKey === 'sold_out') {
      var isSoldOut = statusKey === 'sold_out';
      if (stateBadge) {
        stateBadge.className = 'vops-state-badge ' + (isSoldOut ? 'is-soldout' : 'is-paused');
        stateBadge.textContent = isSoldOut ? '🚫 Sold out for today' : '⏸ Temporarily paused';
      }
      if (headline) {
        headline.textContent = isSoldOut ? 'Marked sold out for today' : 'Walk-up service is paused';
      }
      if (lead) {
        lead.textContent = isSoldOut
          ? 'Customers see "Sold out for today" and you are excluded from the Open Now filter. Resume anytime if another batch is ready.'
          : 'Customers see your spot as temporarily closed right now. Tap Resume when you’re ready to serve again.';
      }
      if (details) {
        details.hidden = detailRows.length === 0;
        details.innerHTML = detailRows.join('');
      }
      if (primaryArea) {
        primaryArea.hidden = false;
        primaryArea.innerHTML =
          '<button type="button" class="primary vops-checkin-cta"' + disAttr + ' id="vopsResumeServiceBtn" onclick="window.bitesharkVendorOps.transitionServiceStatus(\'resume\')">▶ Resume serving now</button>';
      }
      if (liveControls) {
        liveControls.hidden = false;
        liveControls.innerHTML =
          '<button type="button" class="secondary"' + disAttr + ' onclick="window.bitesharkVendorOps.openCheckinModal({relocate:true})">📍 Check in at new spot</button>' +
          '<button type="button" class="secondary vops-btn-danger-outline"' + disAttr + ' onclick="window.bitesharkVendorOps.openEndServiceModal()">⏹ End today’s service</button>';
      }
    } else if (statusKey === 'opening_soon' || statusKey === 'scheduled_opening_later') {
      var hasReadyLocation = Boolean(
        (live.has_active_checkin && live.checked_in_location) ||
          (snap.today_schedule && snap.today_schedule.status === 'scheduled' && snap.today_schedule.location)
      );
      if (stateBadge) {
        stateBadge.className = 'vops-state-badge is-opening';
        stateBadge.textContent = '◐ Opening later today' + (live.opens_at ? ' (' + format12h(live.opens_at) + ')' : '');
      }
      if (headline) {
        headline.textContent = live.opens_at
          ? 'Scheduled to open today at ' + format12h(live.opens_at)
          : 'Scheduled for later today';
      }
      if (lead) {
        lead.textContent = hasReadyLocation
          ? 'Ready to open early at this location? Tap Start serving now to go live immediately.'
          : 'Ready early or already parked? Check in now to go live immediately.';
      }
      if (details) {
        details.hidden = detailRows.length === 0;
        details.innerHTML = detailRows.join('');
      }
      if (primaryArea) {
        primaryArea.hidden = false;
        primaryArea.innerHTML = hasReadyLocation
          ? '<button type="button" class="primary vops-checkin-cta" id="vopsStartServingNowBtn"' + disAttr + ' onclick="window.bitesharkVendorOps.transitionServiceStatus(\'start_service\')">▶ Start serving now</button>'
          : '<button type="button" class="primary vops-checkin-cta" id="vopsPrimaryCheckinBtn"' + disAttr + ' onclick="window.bitesharkVendorOps.openCheckinModal()">📍 I’m here — Check in now</button>';
      }
      if (liveControls) {
        liveControls.hidden = false;
        liveControls.innerHTML =
          '<div class="vops-controls-group is-routine">' +
          (hasReadyLocation
            ? '<button type="button" class="secondary" id="vopsPrimaryCheckinBtn"' + disAttr + ' onclick="window.bitesharkVendorOps.openCheckinModal()">📍 Change location</button>'
            : '') +
          '<button type="button" class="secondary"' + disAttr + ' onclick="window.bitesharkVendorOps.openHoursModal()">🕒 Change hours</button>' +
          '<button type="button" class="secondary" data-rx-allow-readonly="1" onclick="shareOwnerLocation()">📤 Share location</button>' +
          '</div>';
      }
    } else if (statusKey === 'scheduled_not_checked_in') {
      if (stateBadge) {
        stateBadge.className = 'vops-state-badge is-opening';
        stateBadge.textContent = '● Scheduled open — confirm spot';
      }
      if (headline) headline.textContent = 'Your scheduled window is open — confirm your spot';
      if (lead) {
        lead.textContent =
          'Customers see your scheduled hours. Tap Check in to confirm your exact live location and map pin.';
      }
      if (details) {
        details.hidden = detailRows.length === 0;
        details.innerHTML = detailRows.join('');
      }
      if (primaryArea) {
        primaryArea.hidden = false;
        primaryArea.innerHTML =
          '<button type="button" class="primary vops-checkin-cta" id="vopsPrimaryCheckinBtn"' + disAttr + ' onclick="window.bitesharkVendorOps.openCheckinModal()">📍 Confirm spot — Check in</button>';
      }
      if (liveControls) {
        liveControls.hidden = false;
        liveControls.innerHTML =
          '<button type="button" class="secondary"' + disAttr + ' onclick="window.bitesharkVendorOps.openHoursModal()">🕒 Edit hours</button>' +
          '<button type="button" class="secondary vops-btn-warn"' + disAttr + ' onclick="window.bitesharkVendorOps.transitionServiceStatus(\'pause\')">⏸ Pause today</button>';
      }
    } else {
      // `not_serving`, `closed_today`, `ended`, `location_expired`
      if (stateBadge) {
        stateBadge.className = 'vops-state-badge' + (statusKey === 'location_expired' ? ' is-opening' : '');
        stateBadge.textContent =
          statusKey === 'ended'
            ? '○ Service ended for today'
            : statusKey === 'location_expired'
              ? '⌛ Earlier check-in expired'
              : statusKey === 'closed_today'
                ? '○ Marked closed today'
                : '○ Not currently serving';
      }
      if (headline) {
        headline.textContent =
          statusKey === 'ended'
            ? 'Wrapped up for today'
            : statusKey === 'location_expired'
              ? 'Your earlier check-in expired'
              : 'Not currently visible as serving';
      }
      if (lead) {
        lead.textContent =
          statusKey === 'ended'
            ? 'Starting a second shift or evening pop-up? Check in again anytime.'
            : 'Tap Check in when you arrive to publish your live location and today’s closing time.';
      }
      if (details) {
        details.hidden = true;
        details.innerHTML = '';
      }
      if (primaryArea) {
        primaryArea.hidden = false;
        primaryArea.innerHTML =
          '<button type="button" class="primary vops-checkin-cta" id="vopsPrimaryCheckinBtn"' + disAttr + ' onclick="window.bitesharkVendorOps.openCheckinModal()">📍 I’m here — Check in</button>';
      }
      if (liveControls) {
        liveControls.hidden = true;
        liveControls.innerHTML = '';
      }
    }

    // Today's Hours Card (never populate fictional hours as published!)
    if (hoursVal && hoursSub && editHoursBtn) {
      editHoursBtn.disabled = !canMutate;
      var tSched = snap.today_schedule;
      if (live.has_active_checkin && (live.opens_at || live.closes_at)) {
        hoursVal.textContent =
          (live.opens_at ? format12h(live.opens_at) : 'Now') +
          ' – ' +
          (live.closes_at ? format12h(live.closes_at) : 'Close');
        hoursSub.textContent = 'Published with your active check-in today (Pacific time).';
        editHoursBtn.textContent = 'Edit hours';
      } else if (tSched && tSched.status === 'scheduled' && (tSched.opens_at || tSched.closes_at)) {
        hoursVal.textContent =
          (tSched.opens_at ? format12h(tSched.opens_at) : 'Open') +
          ' – ' +
          (tSched.closes_at ? format12h(tSched.closes_at) : 'Close');
        hoursSub.textContent = 'Published on today’s schedule' + (tSched.location ? ' · ' + tSched.location : '') + '.';
        editHoursBtn.textContent = 'Edit hours';
      } else if (tSched && tSched.status === 'unavailable') {
        hoursVal.textContent = 'Marked closed today';
        hoursSub.textContent = tSched.catering_unavailable
          ? 'Walk-up service and private event requests are marked unavailable today.'
          : 'Walk-up service closed today (private event inquiries unaffected).';
        editHoursBtn.textContent = 'Change hours';
      } else if (
        snap.regular_weekly_hours &&
        snap.regular_weekly_hours.configured &&
        snap.regular_weekly_hours.days &&
        snap.regular_weekly_hours.days[snap.pacific_weekday]
      ) {
        var wkDay = snap.regular_weekly_hours.days[snap.pacific_weekday];
        if (wkDay.enabled && wkDay.opens && wkDay.closes) {
          hoursVal.textContent = format12h(wkDay.opens) + ' – ' + format12h(wkDay.closes);
          hoursSub.textContent = 'Regular ' + snap.pacific_weekday + ' hours (check in when parked to confirm live).';
          editHoursBtn.textContent = 'Override today';
        } else {
          hoursVal.textContent = 'Closed (' + snap.pacific_weekday + ' regular schedule)';
          hoursSub.textContent = 'Popping up today anyway? Check in or set today’s hours.';
          editHoursBtn.textContent = 'Set today’s hours';
        }
      } else {
        hoursVal.textContent = 'No hours published for today';
        hoursSub.textContent = 'Establish today’s hours now or include them when you check in.';
        editHoursBtn.textContent = 'Set today’s hours';
      }
    }

    // Avoid duplicating Today's Hours in a separate card right below `#vopsTodayServiceCard` while actively live with hours shown in the hero
    if (hoursCard) {
      hoursCard.hidden = Boolean(statusKey === 'live_serving' && (live.opens_at || live.closes_at));
    }

    // Immediate Operational Shortcuts (truthful counts only!)
    var counts = snap.counts || {};
    var activePagers = Number(counts.active_pagers || 0);
    var pendingInq = Number(counts.pending_inquiries || 0);
    if (pagerMeta) {
      pagerMeta.textContent =
        activePagers > 0
          ? counts.cooking_pagers + ' cooking · ' + counts.ready_pagers + ' ready'
          : '0 active tickets';
    }
    if (pagerBtn) pagerBtn.classList.toggle('has-attention', activePagers > 0);
    if (inqMeta) {
      inqMeta.textContent = pendingInq === 1 ? '1 awaiting reply' : pendingInq + ' awaiting reply';
    }
    if (inqBtn) inqBtn.classList.toggle('has-attention', pendingInq > 0);
    if (custBadge) {
      var totalAttn = activePagers + pendingInq;
      custBadge.hidden = totalAttn <= 0;
      custBadge.textContent = totalAttn > 99 ? '99+' : String(totalAttn);
    }

    // Canonical Customer Listing Preview
    if (cardMount && snap.customer_listing) {
      if (typeof window.cardHTML === 'function') {
        cardMount.innerHTML = window.cardHTML(snap.customer_listing, 0);
      } else {
        cardMount.innerHTML =
          '<div class="rx-card"><strong>' +
          vEsc(snap.customer_listing.name) +
          '</strong> · ' +
          vEsc(snap.customer_listing.location) +
          ' · ' +
          vEsc(snap.customer_listing.hours) +
          '</div>';
      }
    }
  }

  function renderScheduleAndSavedSpots(snap) {
    var canMutate = Boolean(snap.can_mutate && !snap.preview_read_only);
    var canEditBusiness = Boolean(snap.can_edit_business && !snap.preview_read_only);
    var saved = Array.isArray(snap.saved_locations) ? snap.saved_locations : [];

    // 1. Saved spot quick-fill chips inside Date-Specific Schedule composer
    var schedChips = document.getElementById('vopsScheduleSavedChips');
    if (schedChips) {
      if (saved.length > 0 && canMutate) {
        schedChips.hidden = false;
        schedChips.innerHTML =
          '<span class="vops-spot-group-label" style="width:100%">Fill stop from saved spot:</span>' +
          saved
            .slice(0, 8)
            .map(function (s) {
              return (
                '<button type="button" class="vops-mini-chip" data-sched-spot="' +
                vEsc(s.id) +
                '">📍 ' +
                vEsc(s.label) +
                '</button>'
              );
            })
            .join('');
        schedChips.querySelectorAll('[data-sched-spot]').forEach(function (btn) {
          btn.onclick = function () {
            var match = saved.find(function (x) {
              return x.id === btn.dataset.schedSpot;
            });
            if (!match) return;
            var locInp = document.getElementById('vopsScheduleLocation');
            var oInp = document.getElementById('ownerOpensAt');
            var cInp = document.getElementById('ownerClosesAt');
            var openChk = document.getElementById('ownerIsOpen');
            if (locInp) locInp.value = match.location_text;
            if (oInp && match.usual_opens_at) oInp.value = match.usual_opens_at;
            if (cInp && match.usual_closes_at) cInp.value = match.usual_closes_at;
            if (openChk) openChk.checked = true;
          };
        });
      } else {
        schedChips.hidden = true;
        schedChips.innerHTML = '';
      }
    }

    // 2. Saved Locations Manager List
    var listEl = document.getElementById('vopsSavedSpotsList');
    var addBtn = document.getElementById('vopsAddSavedSpotToggleBtn');
    if (addBtn) addBtn.disabled = !canMutate;
    if (listEl) {
      if (!saved.length) {
        listEl.innerHTML =
          '<div class="empty" style="padding:18px 14px">No saved spots yet. Add your regular brewery, market, or downtown corners — or check “Remember this spot” during your next check-in.</div>';
      } else {
        listEl.innerHTML = saved
          .map(function (s) {
            var hrs =
              s.usual_opens_at && s.usual_closes_at
                ? ' · Usual ' + format12h(s.usual_opens_at) + '–' + format12h(s.usual_closes_at)
                : '';
            var pinTxt = s.has_coordinates ? '✓ Map pin saved' : 'Text address';
            return (
              '<div class="vops-saved-item" data-saved-spot-id="' +
              vEsc(s.id) +
              '">' +
              '<div class="vops-saved-item-head">' +
              '<div><strong>' +
              vEsc(s.label) +
              '</strong><div class="vops-saved-item-meta">' +
              vEsc(s.location_text) +
              (s.location_note ? ' · “' + vEsc(s.location_note) + '”' : '') +
              '<br><small>' +
              vEsc(pinTxt + hrs) +
              '</small></div></div>' +
              '</div>' +
              '<div class="vops-saved-item-actions">' +
              '<button type="button" class="primary"' +
              (canMutate ? '' : ' disabled') +
              ' data-checkin-saved="' +
              vEsc(s.id) +
              '">📍 Check in here</button>' +
              '<button type="button" class="secondary"' +
              (canMutate ? '' : ' disabled') +
              ' data-edit-saved="' +
              vEsc(s.id) +
              '">Edit</button>' +
              '<button type="button" class="secondary vops-btn-danger-outline"' +
              (canMutate ? '' : ' disabled') +
              ' data-delete-saved="' +
              vEsc(s.id) +
              '">Remove</button>' +
              '</div>' +
              '</div>'
            );
          })
          .join('');

        listEl.querySelectorAll('[data-checkin-saved]').forEach(function (btn) {
          btn.onclick = function () {
            openCheckinModal({ savedLocationId: btn.dataset.checkinSaved });
          };
        });
        listEl.querySelectorAll('[data-edit-saved]').forEach(function (btn) {
          btn.onclick = function () {
            var spot = saved.find(function (x) {
              return x.id === btn.dataset.editSaved;
            });
            if (spot) populateSavedSpotForm(spot);
          };
        });
        listEl.querySelectorAll('[data-delete-saved]').forEach(function (btn) {
          btn.onclick = function () {
            if (btn.dataset.confirming === '1') {
              deleteSavedSpot(btn.dataset.deleteSaved);
              return;
            }
            btn.dataset.confirming = '1';
            btn.textContent = 'Confirm remove?';
            btn.classList.add('is-confirming');
            setTimeout(function () {
              if (btn && btn.isConnected && btn.dataset.confirming === '1') {
                delete btn.dataset.confirming;
                btn.textContent = 'Remove';
                btn.classList.remove('is-confirming');
              }
            }, 4500);
          };
        });
      }
    }

    // 3. Regular Weekly Hours Grid (`owner` editable, `staff` / preview read-only)
    var weeklyHost = document.getElementById('vopsWeeklyHoursRows');
    var saveWeeklyBtn = document.getElementById('vopsSaveWeeklyHoursBtn');
    var copyMonBtn = document.getElementById('vopsCopyMonWeekdaysBtn');
    var daysMap = (snap.regular_weekly_hours && snap.regular_weekly_hours.days) || {};
    if (saveWeeklyBtn) {
      saveWeeklyBtn.disabled = !canEditBusiness;
      saveWeeklyBtn.textContent =
        snap.role === 'staff' ? 'Vendor Owner permission required to edit weekly defaults' : 'Save regular weekly hours';
    }
    if (copyMonBtn) copyMonBtn.disabled = !canEditBusiness;
    if (weeklyHost) {
      weeklyHost.innerHTML = WEEKDAYS.map(function (d) {
        var entry = daysMap[d.key] || { enabled: false, opens: null, closes: null };
        var enabled = Boolean(entry.enabled);
        var opens = entry.opens || '11:00';
        var closes = entry.closes || '19:00';
        return (
          '<div class="vops-weekly-row" data-wk-day="' +
          d.key +
          '">' +
          '<label class="vops-weekly-day-toggle">' +
          '<input type="checkbox" data-wk-enabled="' +
          d.key +
          '"' +
          (enabled ? ' checked' : '') +
          (canEditBusiness ? '' : ' disabled') +
          '>' +
          '<span>' +
          d.key +
          '</span>' +
          '</label>' +
          '<div class="vops-weekly-times">' +
          '<input type="time" aria-label="' +
          d.label +
          ' opening time" data-wk-opens="' +
          d.key +
          '" value="' +
          vEsc(opens) +
          '"' +
          (!enabled ? ' hidden' : '') +
          (canEditBusiness ? '' : ' disabled') +
          '>' +
          '<span data-wk-sep="' +
          d.key +
          '"' +
          (!enabled ? ' hidden' : '') +
          '>to</span>' +
          '<input type="time" aria-label="' +
          d.label +
          ' closing time" data-wk-closes="' +
          d.key +
          '" value="' +
          vEsc(closes) +
          '"' +
          (!enabled ? ' hidden' : '') +
          (canEditBusiness ? '' : ' disabled') +
          '>' +
          '<span class="vops-weekly-closed-lbl" data-wk-closed-lbl="' +
          d.key +
          '"' +
          (enabled ? ' hidden' : '') +
          '>Closed</span>' +
          '</div>' +
          '</div>'
        );
      }).join('');

      weeklyHost.querySelectorAll('[data-wk-enabled]').forEach(function (chk) {
        chk.onchange = function () {
          var k = chk.dataset.wkEnabled;
          var on = chk.checked;
          var o = weeklyHost.querySelector('[data-wk-opens="' + k + '"]');
          var s = weeklyHost.querySelector('[data-wk-sep="' + k + '"]');
          var c = weeklyHost.querySelector('[data-wk-closes="' + k + '"]');
          var cl = weeklyHost.querySelector('[data-wk-closed-lbl="' + k + '"]');
          if (o) o.hidden = !on;
          if (s) s.hidden = !on;
          if (c) c.hidden = !on;
          if (cl) cl.hidden = on;
        };
      });
    }

    // 4. Decoupled Private Event Catering Availability
    var catToggle = document.getElementById('vopsCateringGlobalToggle');
    var catLbl = document.getElementById('vopsCateringStatusLabel');
    var catSub = document.getElementById('vopsCateringStatusSub');
    var biz = snap.business || {};
    if (catToggle && catLbl && catSub) {
      if (!biz.event_bookable) {
        catToggle.checked = false;
        catToggle.disabled = true;
        catLbl.textContent = 'Not configured for private event catering';
        catSub.textContent = 'This listing type does not accept private event inquiries on BiteShark.';
      } else {
        catToggle.checked = Boolean(biz.profile_accepting_bookings);
        catToggle.disabled = !canEditBusiness;
        catLbl.textContent = biz.accepting_bookings
          ? 'Accepting private event inquiries'
          : 'Private event inquiries paused';
        catSub.textContent =
          snap.role === 'staff'
            ? 'Managed by Vendor Owner — independent of daily walk-up check-ins.'
            : biz.restrictions && biz.restrictions.bookings_restricted
              ? 'Temporarily restricted by platform governance.'
              : 'Customers can send event requests for future dates even when walk-up service is closed.';
      }
    }
  }

  function renderCustomersAndBusinessPanels(snap) {
    var staffNotice = document.getElementById('vopsStaffInquiryNotice');
    if (staffNotice) {
      staffNotice.hidden = snap.role !== 'staff';
    }
    var bizSummary = document.getElementById('vopsBusinessSummary');
    if (bizSummary && snap.business) {
      var b = snap.business;
      bizSummary.innerHTML =
        '<div><strong>' +
        vEsc(b.name) +
        '</strong> · ' +
        vEsc(b.cuisine || 'Food') +
        ' · ' +
        vEsc(b.city || 'Sonoma County') +
        '</div>' +
        '<div style="margin-top:4px;color:var(--muted)">' +
        vEsc(b.description || '') +
        '</div>' +
        '<div style="margin-top:6px;font-size:12.5px;font-weight:700;color:var(--trk-green)">' +
        (b.verified ? '✓ Business verified by BiteShark' : '◐ Listing verification pending platform review') +
        ' · ' +
        (b.accepting_bookings ? 'Catering inquiries open' : 'Catering inquiries paused') +
        '</div>';
    }

    // Sync inquiry stats & pager queue
    if (typeof window.renderOwnerStats === 'function' && snap.counts) {
      window.renderOwnerStats({
        total_requests: snap.counts.total_inquiries,
        pending: snap.counts.pending_inquiries,
        accepted: snap.counts.accepted_inquiries
      });
    }
  }

  function applyReadOnlyPreviewControlLocks(snap) {
    if (!snap || !snap.preview_read_only) return;
    document
      .querySelectorAll(
        '#ownerScreen button:not([data-rx-allow-readonly="1"]), #ownerScreen input:not([readonly]), #ownerScreen select:not(#ownerTruckSelect), #ownerScreen textarea'
      )
      .forEach(function (el) {
        el.disabled = true;
        el.title = 'Disabled in read-only Admin Preview';
      });
  }

  async function loadOperations(requestedVendorId, opts) {
    var options = opts || {};
    bindTabKeyboardNavigation();
    relocateInjectedRoleCards();

    var vid = requestedVendorId || currentVendorId();
    state.loading = true;
    state.loadError = null;

    var url = '/api/vendor/operations' + (vid ? '?vendor_id=' + encodeURIComponent(vid) : '');
    var out = await vopsFetchJson(url);
    state.loading = false;

    if (!out.ok) {
      if (out.status === 401) {
        renderSyncAndOfflineBanner();
        renderGuestOrNonVendorState('unauthenticated');
        return null;
      }
      if (out.status === 403 && (out.code === 'NO_VENDOR_MEMBERSHIP' || out.code === 'FORBIDDEN_VENDOR')) {
        renderSyncAndOfflineBanner();
        renderGuestOrNonVendorState('no_membership');
        return null;
      }
      state.loadError = out.error;
      renderSyncAndOfflineBanner();
      return null;
    }

    var snap = out.data;
    state.snapshot = snap;
    state.loadError = null;
    state.lastLoadedAtMs = Date.now();
    state.uncertainMutation = null;

    if (typeof setActiveOwnerTruckId === 'function') {
      setActiveOwnerTruckId(snap.vendor_id);
    }

    syncSnapshotIntoCatalog(snap.customer_listing);
    renderSyncAndOfflineBanner();
    renderHeaderFromSnapshot(snap);
    renderTodayPanel(snap);
    renderScheduleAndSavedSpots(snap);
    renderCustomersAndBusinessPanels(snap);

    if (typeof window.bitesharkSyncOwnerVendorContext === 'function') {
      window.bitesharkSyncOwnerVendorContext(snap.vendor_id);
    }

    if (snap.preview_read_only || options.previewReadOnly) {
      applyReadOnlyPreviewControlLocks(snap);
    }

    // Honor URL tab deep link (`?tab=...` or `#vendor-<tab>`) & one-time `?checkin=1` after verified snapshot loads
    if (!state.autoOpenedCheckinFromQuery && !options.silent) {
      try {
        var sp = new URLSearchParams(window.location.search || '');
        var tabParam = sp.get('tab');
        var hashMatch = /^#vendor-(today|schedule|customers|business)$/i.exec(window.location.hash || '');
        var initialTab = tabParam && TAB_ORDER.indexOf(tabParam) >= 0 ? tabParam : hashMatch ? hashMatch[1].toLowerCase() : null;
        if (initialTab && TAB_ORDER.indexOf(initialTab) >= 0) {
          switchTab(initialTab, { syncHash: false });
        }
        if (sp.get('checkin') === '1' && snap.can_mutate && !snap.preview_read_only) {
          state.autoOpenedCheckinFromQuery = true;
          openCheckinModal();
        }
      } catch (_e) {}
    }

    return snap;
  }

  // ===========================================================================
  // SIGNATURE CHECK-IN WORKFLOW (`#vendorCheckinModal`)
  // ===========================================================================
  function setCheckinError(msg, opts) {
    var errEl = document.getElementById('vopsCheckinError');
    if (!errEl) return;
    if (!msg) {
      errEl.hidden = true;
      errEl.innerHTML = '';
      return;
    }
    errEl.hidden = false;
    if (opts && opts.showVerifyButton) {
      errEl.innerHTML =
        '<div>' +
        vEsc(msg) +
        '</div>' +
        '<div style="margin-top:8px"><button type="button" class="secondary vops-inline-btn" id="vopsVerifyUncertainCheckinBtn" onclick="window.bitesharkVendorOps.verifyUncertainStatus()">↻ Verify live status</button></div>';
      return;
    }
    errEl.textContent = msg;
  }

  async function verifyUncertainStatus() {
    var pending = state.uncertainMutation;
    var vid = (pending && pending.vendorId) || currentVendorId();
    var verifyBtn = document.getElementById('vopsVerifyUncertainCheckinBtn');
    if (verifyBtn) {
      verifyBtn.disabled = true;
      verifyBtn.textContent = 'Checking live status…';
    }
    var out = await vopsFetchJson('/api/vendor/operations' + (vid ? '?vendor_id=' + encodeURIComponent(vid) : ''), {
      timeoutMs: 8000,
      operationName: 'vendor.verify_uncertain'
    });
    if (verifyBtn) {
      verifyBtn.disabled = false;
      verifyBtn.textContent = '↻ Verify live status';
    }
    if (!out.ok || !out.data) {
      if (pending && pending.kind === 'checkin') {
        setCheckinError(
          'Still unable to reach BiteShark — keep this window open so your details stay saved, then tap "Verify live status" once reception returns.',
          { showVerifyButton: true }
        );
      }
      return null;
    }

    var snap = out.data;
    state.snapshot = snap;
    state.lastLoadedAtMs = Date.now();
    syncSnapshotIntoCatalog(snap.customer_listing);
    renderHeaderFromSnapshot(snap);
    renderTodayPanel(snap);
    renderScheduleAndSavedSpots(snap);
    renderCustomersAndBusinessPanels(snap);

    if (pending && typeof pending.matcher === 'function' && pending.matcher(snap)) {
      state.uncertainMutation = null;
      if (pending.kind === 'checkin') {
        setCheckinError('');
        closeCheckinModal();
        switchTab('today');
      }
      var syncBanner = document.getElementById('vopsSyncBanner');
      if (syncBanner) {
        syncBanner.hidden = false;
        syncBanner.className = 'bs-feedback-banner bs-tone-ok';
        syncBanner.innerHTML =
          '<strong>✓ Verified — your update is live on BiteShark!</strong> Customers see your current listing at <strong>' +
          vEsc(snap.live_service.location || snap.business.name) +
          '</strong>.';
      }
      if (typeof window.toast === 'function') window.toast('Verified — your update is live on BiteShark!');
      return snap;
    }

    state.uncertainMutation = null;
    if (pending && pending.kind === 'checkin') {
      setCheckinError(
        'Verified: your public listing has not been updated yet. Your entered details are still here — tap Go live on BiteShark to publish now.'
      );
    } else {
      var banner = document.getElementById('vopsSyncBanner');
      if (banner) {
        banner.hidden = false;
        banner.className = 'bs-feedback-banner bs-tone-warn';
        banner.innerHTML =
          '<strong>Verified:</strong> That status change did not reach BiteShark — your public listing has not been updated. Please try again.';
      }
    }
    return snap;
  }

  function setGpsStatus(msg, isWarn) {
    var el = document.getElementById('vopsGpsStatusMsg');
    if (!el) return;
    if (!msg) {
      el.hidden = true;
      el.textContent = '';
      return;
    }
    el.hidden = false;
    el.className = 'vops-gps-status' + (isWarn ? ' is-warn' : '');
    el.textContent = msg;
  }

  function updateCoordConfirmationUI() {
    var bar = document.getElementById('vopsCoordConfirmBar');
    var latInp = document.getElementById('vopsCheckinLat');
    var lngInp = document.getElementById('vopsCheckinLng');
    var mapWrap = document.getElementById('vopsCheckinMapWrap');
    var hasCoords = Boolean(
      state.checkin.hasCoords &&
        Number.isFinite(state.checkin.lat) &&
        Number.isFinite(state.checkin.lng)
    );

    if (latInp && document.activeElement !== latInp) {
      latInp.value = hasCoords ? String(Number(state.checkin.lat.toFixed(6))) : '';
    }
    if (lngInp && document.activeElement !== lngInp) {
      lngInp.value = hasCoords ? String(Number(state.checkin.lng.toFixed(6))) : '';
    }

    if (bar) {
      if (hasCoords) {
        bar.className = 'vops-coord-pill is-confirmed';
        bar.textContent =
          '✓ Map pin coordinates confirmed — customers can tap straight to your exact spot.';
      } else {
        bar.className = 'vops-coord-pill is-text';
        bar.textContent =
          'Text location only — customers see your written address without a map pin.';
      }
    }

    var mapAllowed =
      typeof window.L !== 'undefined' &&
      !(typeof window.isInteractiveMapDisabledByControl === 'function' && window.isInteractiveMapDisabledByControl());
    if (mapWrap) {
      if (hasCoords && mapAllowed) {
        mapWrap.hidden = false;
        syncCheckinMiniMap(state.checkin.lat, state.checkin.lng);
      } else {
        mapWrap.hidden = true;
      }
    }
  }

  function syncRememberSectionVisibility() {
    var remSec = document.getElementById('vopsRememberSection');
    var remChk = document.getElementById('vopsCheckinRemember');
    var remWrap = document.getElementById('vopsRememberLabelWrap');
    var isAlreadySaved = Boolean(state.checkin.selectedSavedId);
    if (remSec) {
      remSec.hidden = isAlreadySaved;
    }
    if (isAlreadySaved) {
      if (remChk) remChk.checked = false;
      if (remWrap) remWrap.hidden = true;
    }
  }

  function syncCheckinMiniMap(lat, lng) {
    if (typeof window.L === 'undefined') return;
    var host = document.getElementById('vopsCheckinMiniMap');
    if (!host) return;
    try {
      if (!state.checkin.miniMap) {
        var mapCfg =
          typeof window.getValidatedBrowserMapConfig === 'function' ? window.getValidatedBrowserMapConfig() : null;
        var tileUrl = (mapCfg && mapCfg.tileUrl) || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
        var tileOpts = {
          maxZoom: (mapCfg && mapCfg.maxZoom) || 19,
          referrerPolicy: (mapCfg && mapCfg.referrerPolicy) || 'origin'
        };
        state.checkin.miniMap = window.L.map(host, {
          zoomControl: true,
          attributionControl: false
        }).setView([lat, lng], 15);
        window.L.tileLayer(tileUrl, tileOpts).addTo(state.checkin.miniMap);
        state.checkin.miniMarker = window.L.marker([lat, lng], { draggable: true }).addTo(state.checkin.miniMap);
        state.checkin.miniMarker.on('dragend', function () {
          var pos = state.checkin.miniMarker.getLatLng();
          state.checkin.lat = Number(pos.lat.toFixed(6));
          state.checkin.lng = Number(pos.lng.toFixed(6));
          state.checkin.hasCoords = true;
          state.checkin.selectedSavedId = null;
          updateCoordConfirmationUI();
        });
        state.checkin.miniMap.on('click', function (ev) {
          if (!ev || !ev.latlng) return;
          state.checkin.lat = Number(ev.latlng.lat.toFixed(6));
          state.checkin.lng = Number(ev.latlng.lng.toFixed(6));
          state.checkin.hasCoords = true;
          state.checkin.selectedSavedId = null;
          state.checkin.miniMarker.setLatLng([state.checkin.lat, state.checkin.lng]);
          updateCoordConfirmationUI();
        });
      } else {
        state.checkin.miniMap.setView([lat, lng], 15);
        if (state.checkin.miniMarker) {
          state.checkin.miniMarker.setLatLng([lat, lng]);
        }
      }
      setTimeout(function () {
        if (state.checkin.miniMap && typeof state.checkin.miniMap.invalidateSize === 'function') {
          state.checkin.miniMap.invalidateSize();
        }
      }, 90);
    } catch (_mapErr) {
      var wrap = document.getElementById('vopsCheckinMapWrap');
      if (wrap) wrap.hidden = true;
    }
  }

  function clearCheckinCoordinates() {
    state.checkin.hasCoords = false;
    state.checkin.lat = null;
    state.checkin.lng = null;
    var latInp = document.getElementById('vopsCheckinLat');
    var lngInp = document.getElementById('vopsCheckinLng');
    if (latInp) latInp.value = '';
    if (lngInp) lngInp.value = '';
    setGpsStatus('', false);
    updateCoordConfirmationUI();
  }

  function applySpotSelection(spot) {
    var locInp = document.getElementById('vopsCheckinLocation');
    var noteInp = document.getElementById('vopsCheckinNote');
    var opensInp = document.getElementById('vopsCheckinOpens');
    var closesInp = document.getElementById('vopsCheckinCloses');
    var prov = document.getElementById('vopsHoursProvenanceNote');

    if (locInp) locInp.value = spot.location_text || '';
    if (noteInp && spot.location_note) {
      noteInp.value = spot.location_note;
      var optDet = document.getElementById('vopsCheckinOptionalDetails');
      if (optDet) optDet.open = true;
    }
    state.checkin.selectedSavedId = spot.id || null;

    if (spot.lat != null && spot.lng != null && Number.isFinite(Number(spot.lat)) && Number.isFinite(Number(spot.lng))) {
      state.checkin.hasCoords = true;
      state.checkin.lat = Number(spot.lat);
      state.checkin.lng = Number(spot.lng);
    } else {
      state.checkin.hasCoords = false;
      state.checkin.lat = null;
      state.checkin.lng = null;
    }

    if (spot.usual_opens_at && spot.usual_closes_at && opensInp && closesInp && (!opensInp.value || !closesInp.value)) {
      opensInp.value = spot.usual_opens_at;
      closesInp.value = spot.usual_closes_at;
      if (prov) prov.textContent = 'Usual hours from "' + (spot.label || 'saved spot') + '"';
    }

    setCheckinError('');
    syncRememberSectionVisibility();
    updateCoordConfirmationUI();
    updateExpirationPreview();
    highlightActiveSpotChip();
  }

  function highlightActiveSpotChip() {
    document.querySelectorAll('#vopsQuickSpotPickers [data-spot-saved-id]').forEach(function (btn) {
      btn.classList.toggle('active', Boolean(state.checkin.selectedSavedId && btn.dataset.spotSavedId === state.checkin.selectedSavedId));
    });
  }

  function renderQuickSpotPickers(snap) {
    var host = document.getElementById('vopsQuickSpotPickers');
    if (!host || !snap) return;
    var blocks = [];

    // 1. Today's scheduled stop (if present)
    if (snap.today_schedule && snap.today_schedule.status === 'scheduled' && snap.today_schedule.location) {
      blocks.push(
        '<div><span class="vops-spot-group-label">Today’s scheduled stop</span>' +
          '<div class="vops-chip-row"><button type="button" class="vops-spot-chip" id="vopsPickScheduledSpotBtn">🗓️ ' +
          vEsc(snap.today_schedule.location) +
          '</button></div></div>'
      );
    }

    // 2. Saved locations
    var saved = Array.isArray(snap.saved_locations) ? snap.saved_locations : [];
    if (saved.length > 0) {
      blocks.push(
        '<div><span class="vops-spot-group-label">Saved spots</span><div class="vops-chip-row">' +
          saved
            .slice(0, 8)
            .map(function (s) {
              return (
                '<button type="button" class="vops-spot-chip" data-spot-saved-id="' +
                vEsc(s.id) +
                '">★ ' +
                vEsc(s.label) +
                '</button>'
              );
            })
            .join('') +
          '</div></div>'
      );
    }

    // 3. Recent spot (if distinct from saved locations)
    var rec = snap.recent_location;
    if (
      rec &&
      rec.location_text &&
      !saved.some(function (s) {
        return s.location_text.toLowerCase() === rec.location_text.toLowerCase();
      })
    ) {
      blocks.push(
        '<div><span class="vops-spot-group-label">Recent spot</span>' +
          '<div class="vops-chip-row"><button type="button" class="vops-spot-chip" id="vopsPickRecentSpotBtn">↺ ' +
          vEsc(rec.location_text) +
          '</button></div></div>'
      );
    }

    host.innerHTML = blocks.join('');

    var schedBtn = document.getElementById('vopsPickScheduledSpotBtn');
    if (schedBtn && snap.today_schedule) {
      schedBtn.onclick = function () {
        var inherited = findMatchingSpotCoords(snap.today_schedule.location, snap);
        applySpotSelection({
          id: inherited ? inherited.savedId : null,
          label: "Today's scheduled stop",
          location_text: snap.today_schedule.location,
          lat: inherited ? inherited.lat : null,
          lng: inherited ? inherited.lng : null,
          usual_opens_at: snap.today_schedule.opens_at,
          usual_closes_at: snap.today_schedule.closes_at
        });
      };
    }

    host.querySelectorAll('[data-spot-saved-id]').forEach(function (btn) {
      btn.onclick = function () {
        var found = saved.find(function (s) {
          return s.id === btn.dataset.spotSavedId;
        });
        if (found) applySpotSelection(found);
      };
    });

    var recBtn = document.getElementById('vopsPickRecentSpotBtn');
    if (recBtn && rec) {
      recBtn.onclick = function () {
        applySpotSelection(rec);
      };
    }
  }

  function filterSpotSuggestions(query) {
    var box = document.getElementById('vopsSpotSearchResults');
    if (!box) return;
    var q = String(query || '').trim().toLowerCase();
    if (!q) {
      box.hidden = true;
      box.innerHTML = '';
      return;
    }
    var saved = (state.snapshot && state.snapshot.saved_locations) || [];
    var matches = [];
    saved.forEach(function (s) {
      if (
        s.label.toLowerCase().indexOf(q) >= 0 ||
        s.location_text.toLowerCase().indexOf(q) >= 0
      ) {
        matches.push({ kind: 'saved', item: s });
      }
    });
    SONOMA_KNOWN_SPOTS.forEach(function (k) {
      if (
        k.label.toLowerCase().indexOf(q) >= 0 ||
        k.location_text.toLowerCase().indexOf(q) >= 0
      ) {
        matches.push({ kind: 'sonoma', item: k });
      }
    });

    if (!matches.length) {
      box.hidden = false;
      box.innerHTML =
        '<small class="vops-muted-note" style="margin:0">No preset match — enter your exact street or plaza name directly below.</small>';
      return;
    }

    box.hidden = false;
    box.innerHTML = matches
      .slice(0, 6)
      .map(function (m, idx) {
        return (
          '<button type="button" class="vops-spot-chip" data-spot-match-idx="' +
          idx +
          '">' +
          (m.kind === 'saved' ? '★ ' : '⌖ ') +
          vEsc(m.item.label) +
          '</button>'
        );
      })
      .join('');

    box.querySelectorAll('[data-spot-match-idx]').forEach(function (btn) {
      btn.onclick = function () {
        var pick = matches[Number(btn.dataset.spotMatchIdx)];
        if (!pick) return;
        applySpotSelection(pick.item);
        box.hidden = true;
        var searchInp = document.getElementById('vopsCheckinPlaceSearch');
        if (searchInp) searchInp.value = '';
      };
    });
  }

  function onManualLocationInput() {
    // If operator types a brand-new address manually, clear any previous saved-spot ID binding
    // (keep explicit GPS coordinates if they just clicked "Use my current location" and refined the label!)
    if (state.checkin.selectedSavedId) {
      state.checkin.selectedSavedId = null;
      state.checkin.hasCoords = false;
      state.checkin.lat = null;
      state.checkin.lng = null;
      syncRememberSectionVisibility();
      updateCoordConfirmationUI();
      highlightActiveSpotChip();
    }
    setCheckinError('');
  }

  function onManualCoordsInput() {
    var latRaw = (document.getElementById('vopsCheckinLat') || {}).value || '';
    var lngRaw = (document.getElementById('vopsCheckinLng') || {}).value || '';
    var latTrim = latRaw.trim();
    var lngTrim = lngRaw.trim();
    if (!latTrim && !lngTrim) {
      state.checkin.hasCoords = false;
      state.checkin.lat = null;
      state.checkin.lng = null;
      updateCoordConfirmationUI();
      return;
    }
    var latNum = Number(latTrim);
    var lngNum = Number(lngTrim);
    if (
      latTrim &&
      lngTrim &&
      Number.isFinite(latNum) &&
      Number.isFinite(lngNum) &&
      latNum >= -90 &&
      latNum <= 90 &&
      lngNum >= -180 &&
      lngNum <= 180 &&
      !(Math.abs(latNum) < 1e-6 && Math.abs(lngNum) < 1e-6)
    ) {
      state.checkin.hasCoords = true;
      state.checkin.lat = latNum;
      state.checkin.lng = lngNum;
    } else {
      state.checkin.hasCoords = false;
      state.checkin.lat = null;
      state.checkin.lng = null;
    }
    updateCoordConfirmationUI();
  }

  function nearestSonomaPlaceLabel(lat, lng) {
    var best = null;
    var bestMiles = Infinity;
    SONOMA_KNOWN_SPOTS.forEach(function (s) {
      var dLat = ((s.lat - lat) * Math.PI) / 180;
      var dLng = ((s.lng - lng) * Math.PI) / 180;
      var a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat * Math.PI) / 180) * Math.cos((s.lat * Math.PI) / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
      var miles = 3958.8 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      if (miles < bestMiles) {
        bestMiles = miles;
        best = { spot: s, miles: miles };
      }
    });
    if (!best) return '';
    if (best.miles <= 0.35) return best.spot.location_text;
    var town = best.spot.label.split('·')[1] ? best.spot.label.split('·')[1].trim() : 'Sonoma County';
    if (best.miles <= 12) return 'Near ' + town + ' (confirm street or landmark)';
    return '';
  }

  function requestCheckinGps() {
    var btn = document.getElementById('vopsUseGpsBtn');
    if (!navigator.geolocation || typeof navigator.geolocation.getCurrentPosition !== 'function') {
      setGpsStatus(
        'GPS is not available on this device or browser. Pick a saved spot or type your street/plaza below.',
        true
      );
      var locFallback = document.getElementById('vopsCheckinLocation');
      if (locFallback) locFallback.focus();
      return;
    }

    if (btn) {
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
    }
    setGpsStatus('Requesting your current GPS location…', false);

    navigator.geolocation.getCurrentPosition(
      function (pos) {
        if (btn) {
          btn.disabled = false;
          btn.removeAttribute('aria-busy');
        }
        var lat = Number(pos.coords.latitude.toFixed(6));
        var lng = Number(pos.coords.longitude.toFixed(6));
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || (Math.abs(lat) < 1e-6 && Math.abs(lng) < 1e-6)) {
          setGpsStatus('Device returned an invalid GPS reading. Enter your location description manually below.', true);
          return;
        }
        state.checkin.hasCoords = true;
        state.checkin.lat = lat;
        state.checkin.lng = lng;
        state.checkin.selectedSavedId = null;
        syncRememberSectionVisibility();
        highlightActiveSpotChip();

        var locInp = document.getElementById('vopsCheckinLocation');
        if (locInp && !locInp.value.trim()) {
          var suggested = nearestSonomaPlaceLabel(lat, lng);
          if (suggested) locInp.value = suggested;
        }
        setGpsStatus('✓ GPS coordinates captured. Confirm or refine your spot name below.', false);
        updateCoordConfirmationUI();
      },
      function (err) {
        if (btn) {
          btn.disabled = false;
          btn.removeAttribute('aria-busy');
        }
        var msg =
          err && err.code === 1
            ? 'Location permission was declined — no problem! Pick a saved spot or enter your street/landmark manually below.'
            : 'Could not get a GPS fix right now (weak signal or unavailable). Enter your spot name manually below to continue.';
        setGpsStatus(msg, true);
        var locInp = document.getElementById('vopsCheckinLocation');
        if (locInp) locInp.focus();
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  }

  function applyQuickNote(text) {
    var inp = document.getElementById('vopsCheckinNote');
    if (!inp) return;
    var optDet = document.getElementById('vopsCheckinOptionalDetails');
    if (optDet) optDet.open = true;
    var cur = inp.value.trim();
    if (!cur) {
      inp.value = text;
    } else if (cur.toLowerCase().indexOf(text.toLowerCase()) === -1) {
      inp.value = (cur + ' · ' + text).slice(0, 160);
    }
  }

  function setCheckinMode(mode) {
    state.checkin.mode = mode === 'opening_later' ? 'opening_later' : 'serving_now';
    var btnNow = document.getElementById('vopsModeServingNow');
    var btnLater = document.getElementById('vopsModeOpeningLater');
    var pubBtn = document.getElementById('vopsPublishCheckinBtn');
    var isNow = state.checkin.mode === 'serving_now';
    if (btnNow) {
      btnNow.classList.toggle('active', isNow);
      btnNow.setAttribute('aria-pressed', String(isNow));
    }
    if (btnLater) {
      btnLater.classList.toggle('active', !isNow);
      btnLater.setAttribute('aria-pressed', String(!isNow));
    }
    if (pubBtn && !state.checkin.inFlight) {
      pubBtn.textContent = isNow ? 'Go live on BiteShark' : 'Publish today’s opening on BiteShark';
    }
    updateExpirationPreview();
  }

  function applyShiftPreset(opens, closes) {
    var o = document.getElementById('vopsCheckinOpens');
    var c = document.getElementById('vopsCheckinCloses');
    var prov = document.getElementById('vopsHoursProvenanceNote');
    if (o) o.value = opens;
    if (c) c.value = closes;
    if (prov) prov.textContent = 'Selected shift preset';
    updateExpirationPreview();
  }

  function updateExpirationPreview() {
    var modeSel = document.getElementById('vopsCheckinExpiryMode');
    var opensInp = document.getElementById('vopsCheckinOpens');
    var closesInp = document.getElementById('vopsCheckinCloses');
    var summaryEl = document.getElementById('vopsExpirySummaryText');
    if (!modeSel || !summaryEl) return;
    var val = modeSel.value;
    var opensVal = opensInp ? opensInp.value : '';
    var closesVal = closesInp ? closesInp.value : '';
    var earlyNote = '';
    if (state.checkin.mode === 'serving_now' && opensVal) {
      var oMins = parseHHMMMinutes(opensVal);
      var cMins = parseHHMMMinutes(closesVal);
      var nowMins = currentPacificMinutesNow();
      var isOvernightTail = oMins !== null && cMins !== null && oMins > cMins && nowMins < cMins;
      if (oMins !== null && !isOvernightTail && nowMins < oMins) {
        earlyNote = 'Opening early — today’s start time will adjust to right now so customers see you open immediately. ';
      }
    }
    if (val === 'closing') {
      if (closesVal) {
        summaryEl.textContent =
          earlyNote +
          'Your live spot will automatically expire at ' +
          format12h(closesVal) +
          ' Pacific time (up to 24h max).';
      } else {
        summaryEl.textContent =
          earlyNote +
          'No closing time entered — your live spot will automatically expire after 8 hours unless ended earlier.';
      }
    } else {
      var hrs = Math.round(Number(val) / 60);
      summaryEl.textContent = earlyNote + 'Your live spot will automatically expire after ' + hrs + ' hours.';
    }
  }

  function onRememberToggle(checked) {
    var wrap = document.getElementById('vopsRememberLabelWrap');
    var lblInp = document.getElementById('vopsCheckinSaveLabel');
    var locInp = document.getElementById('vopsCheckinLocation');
    if (wrap) wrap.hidden = !checked;
    if (checked && lblInp && !lblInp.value.trim() && locInp && locInp.value.trim()) {
      lblInp.value = locInp.value.trim().slice(0, 50);
    }
  }

  function openCheckinModal(opts) {
    var options = opts || {};
    var snap = state.snapshot;
    if (snap && (snap.preview_read_only || !snap.can_mutate)) return;

    setCheckinError('');
    setGpsStatus('', false);

    var titleEl = document.getElementById('vopsCheckinModalTitle');
    var eyebrowEl = document.getElementById('vopsCheckinEyebrow');
    var locInp = document.getElementById('vopsCheckinLocation');
    var noteInp = document.getElementById('vopsCheckinNote');
    var searchInp = document.getElementById('vopsCheckinPlaceSearch');
    var searchBox = document.getElementById('vopsSpotSearchResults');
    var opensInp = document.getElementById('vopsCheckinOpens');
    var closesInp = document.getElementById('vopsCheckinCloses');
    var provEl = document.getElementById('vopsHoursProvenanceNote');
    var expSel = document.getElementById('vopsCheckinExpiryMode');
    var remChk = document.getElementById('vopsCheckinRemember');
    var remWrap = document.getElementById('vopsRememberLabelWrap');
    var remLbl = document.getElementById('vopsCheckinSaveLabel');
    var optDetails = document.getElementById('vopsCheckinOptionalDetails');
    var advCoords = document.getElementById('vopsAdvancedCoordsDetails');

    if (eyebrowEl) eyebrowEl.textContent = options.relocate ? 'CHANGE LIVE LOCATION' : 'DAILY CHECK-IN';
    if (titleEl) titleEl.textContent = options.relocate ? 'Moving to a new spot?' : 'Where are you serving today?';
    if (searchInp) searchInp.value = '';
    if (searchBox) {
      searchBox.hidden = true;
      searchBox.innerHTML = '';
    }
    if (expSel) expSel.value = 'closing';
    if (remChk) remChk.checked = false;
    if (remWrap) remWrap.hidden = true;
    if (remLbl) remLbl.value = '';
    if (optDetails) optDetails.open = false;
    if (advCoords) advCoords.open = false;

    state.checkin.selectedSavedId = null;
    state.checkin.hasCoords = false;
    state.checkin.lat = null;
    state.checkin.lng = null;

    if (snap) {
      renderQuickSpotPickers(snap);

      // Hours prepopulation
      var hp = snap.hours_prepopulation || {};
      if (opensInp) opensInp.value = hp.opens_at || '';
      if (closesInp) closesInp.value = hp.closes_at || '';
      if (provEl) provEl.textContent = hp.label || 'Optional — add closing time so customers know how long you’re open';

      // Preselect saved location if opened via "Check in here"
      if (options.savedLocationId) {
        var chosenSaved = (snap.saved_locations || []).find(function (s) {
          return s.id === options.savedLocationId;
        });
        if (chosenSaved) {
          applySpotSelection(chosenSaved);
        }
      } else if (options.relocate && snap.live_service) {
        if (locInp) locInp.value = '';
        if (noteInp) noteInp.value = snap.live_service.location_note || '';
      } else if (snap.today_schedule && snap.today_schedule.status === 'scheduled' && snap.today_schedule.location) {
        if (locInp) locInp.value = snap.today_schedule.location;
        if (noteInp) noteInp.value = '';
        var inheritedCoords = findMatchingSpotCoords(snap.today_schedule.location, snap);
        if (inheritedCoords) {
          state.checkin.hasCoords = true;
          state.checkin.lat = inheritedCoords.lat;
          state.checkin.lng = inheritedCoords.lng;
          state.checkin.selectedSavedId = inheritedCoords.savedId || null;
        }
      } else if (snap.live_service && snap.live_service.has_active_checkin && snap.live_service.checked_in_location) {
        if (locInp) locInp.value = snap.live_service.checked_in_location;
        if (noteInp) noteInp.value = snap.live_service.location_note || '';
        if (snap.live_service.checked_in_lat != null && snap.live_service.checked_in_lng != null) {
          state.checkin.hasCoords = true;
          state.checkin.lat = Number(snap.live_service.checked_in_lat);
          state.checkin.lng = Number(snap.live_service.checked_in_lng);
        }
      } else {
        if (locInp) locInp.value = '';
        if (noteInp) noteInp.value = '';
      }
    }

    if (optDetails && noteInp && noteInp.value.trim()) {
      optDetails.open = true;
    }

    syncRememberSectionVisibility();
    highlightActiveSpotChip();
    setCheckinMode('serving_now');
    updateCoordConfirmationUI();
    updateExpirationPreview();

    openModalById('vendorCheckinModal', '#vopsUseGpsBtn', closeCheckinModal);
  }

  function closeCheckinModal() {
    closeModalById('vendorCheckinModal');
  }

  async function submitCheckin(ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    if (state.checkin.inFlight) return;

    var locInp = document.getElementById('vopsCheckinLocation');
    var noteInp = document.getElementById('vopsCheckinNote');
    var latInp = document.getElementById('vopsCheckinLat');
    var lngInp = document.getElementById('vopsCheckinLng');
    var opensInp = document.getElementById('vopsCheckinOpens');
    var closesInp = document.getElementById('vopsCheckinCloses');
    var expSel = document.getElementById('vopsCheckinExpiryMode');
    var remChk = document.getElementById('vopsCheckinRemember');
    var remLbl = document.getElementById('vopsCheckinSaveLabel');
    var pubBtn = document.getElementById('vopsPublishCheckinBtn');

    var locationVal = locInp ? locInp.value.trim() : '';
    if (locationVal.length < 2) {
      setCheckinError('Tell customers where you are serving (at least 2 characters, e.g. "Courthouse Square, Santa Rosa").');
      if (locInp) locInp.focus();
      return;
    }

    // Validate manual coordinate fields if partially typed
    var rawLatStr = latInp ? latInp.value.trim() : '';
    var rawLngStr = lngInp ? lngInp.value.trim() : '';
    if ((rawLatStr && !rawLngStr) || (!rawLatStr && rawLngStr)) {
      setCheckinError('Provide both Latitude and Longitude under Advanced coordinates, or leave both blank for a text-only address.');
      return;
    }

    var opensVal = opensInp && opensInp.value ? opensInp.value.trim() : null;
    var closesVal = closesInp && closesInp.value ? closesInp.value.trim() : null;
    if (state.checkin.mode === 'opening_later' && !opensVal) {
      setCheckinError('Choose an opening time ("Opens at") when publishing an "Opening later today" status.');
      if (opensInp) opensInp.focus();
      return;
    }

    var expChoice = expSel ? expSel.value : 'closing';
    var payload = {
      vendor_id: currentVendorId(),
      location: locationVal,
      location_note: noteInp && noteInp.value.trim() ? noteInp.value.trim() : null,
      lat: state.checkin.hasCoords ? state.checkin.lat : rawLatStr ? rawLatStr : null,
      lng: state.checkin.hasCoords ? state.checkin.lng : rawLngStr ? rawLngStr : null,
      mode: state.checkin.mode,
      opens_at: opensVal,
      closes_at: closesVal,
      ttl_minutes: expChoice !== 'closing' ? Number(expChoice) : undefined,
      saved_location_id: state.checkin.selectedSavedId || undefined,
      remember_location: Boolean(remChk && remChk.checked),
      saved_location_label: remChk && remChk.checked && remLbl ? remLbl.value.trim() : undefined
    };

    var startedAtMs = Date.now();
    var priorObservedIso =
      state.snapshot && state.snapshot.live_service ? state.snapshot.live_service.observed_at || null : null;
    state.checkin.inFlight = true;
    setCheckinError('');
    if (pubBtn) {
      pubBtn.disabled = true;
      pubBtn.setAttribute('aria-busy', 'true');
      pubBtn.textContent = 'Publishing to BiteShark…';
    }

    var out = await vopsFetchJson('/api/vendor/checkin', {
      method: 'POST',
      operationName: 'vendor.checkin.publish',
      body: payload
    });

    var checkinMatcher = function (probeSnap) {
      var ls = probeSnap && probeSnap.live_service;
      if (!ls || !ls.has_active_checkin) return false;
      var obsMs = ls.observed_at ? Date.parse(ls.observed_at) : 0;
      var changedObs = ls.observed_at && ls.observed_at !== priorObservedIso;
      var locMatches =
        String(ls.checked_in_location || ls.location || '').trim().toLowerCase() === locationVal.toLowerCase();
      var expectedServiceStatus = payload.mode === 'opening_later' ? 'opening_later' : 'serving';
      return Boolean(
        locMatches &&
          ls.service_status === expectedServiceStatus &&
          (changedObs || obsMs >= startedAtMs - 3000)
      );
    };

    if (!out.ok && out.uncertainWrite) {
      if (pubBtn) pubBtn.textContent = 'Verifying live status…';
      var recon = await reconcileUncertainMutation(payload.vendor_id, checkinMatcher);
      if (recon.state === 'committed' && recon.snapshot) {
        out = { ok: true, status: 200, data: recon.snapshot, reconciled: true };
      } else if (recon.state === 'uncommitted') {
        state.uncertainMutation = null;
        out = {
          ok: false,
          status: 0,
          code: 'VERIFIED_UNCOMMITTED',
          error:
            'Could not reach BiteShark to complete your check-in. We checked your listing and confirmed your public listing has not been updated — your entered details are still here so you can try again.'
        };
      } else {
        state.uncertainMutation = {
          kind: 'checkin',
          vendorId: payload.vendor_id,
          startedAtMs: startedAtMs,
          matcher: checkinMatcher
        };
        state.checkin.inFlight = false;
        if (pubBtn) {
          pubBtn.disabled = false;
          pubBtn.removeAttribute('aria-busy');
          pubBtn.textContent =
            state.checkin.mode === 'serving_now' ? 'Go live on BiteShark' : 'Publish today’s opening on BiteShark';
        }
        setCheckinError(
          'Connection dropped before BiteShark could confirm whether your check-in went live. Your details are preserved — tap "Verify live status" once reception returns before submitting again.',
          { showVerifyButton: true }
        );
        return;
      }
    }

    state.checkin.inFlight = false;
    if (pubBtn) {
      pubBtn.disabled = false;
      pubBtn.removeAttribute('aria-busy');
      pubBtn.textContent =
        state.checkin.mode === 'serving_now' ? 'Go live on BiteShark' : 'Publish today’s opening on BiteShark';
    }

    if (!out.ok) {
      // Preserve every single entered character and surface clear actionable feedback!
      setCheckinError(out.error + (out.correlationId ? ' (Ref: ' + out.correlationId + ')' : ''));
      return;
    }

    state.snapshot = out.data;
    state.loadError = null;
    state.lastLoadedAtMs = Date.now();
    state.uncertainMutation = null;
    syncSnapshotIntoCatalog(out.data.customer_listing);
    renderSyncAndOfflineBanner();
    renderHeaderFromSnapshot(out.data);
    renderTodayPanel(out.data);
    renderScheduleAndSavedSpots(out.data);
    renderCustomersAndBusinessPanels(out.data);

    // Sync legacy form fields for parity
    var legacyLoc = document.getElementById('ownerLocation');
    var legacyLat = document.getElementById('ownerLat');
    var legacyLng = document.getElementById('ownerLng');
    if (legacyLoc) legacyLoc.value = locationVal;
    if (legacyLat) legacyLat.value = state.checkin.hasCoords ? String(state.checkin.lat) : '';
    if (legacyLng) legacyLng.value = state.checkin.hasCoords ? String(state.checkin.lng) : '';

    closeCheckinModal();
    switchTab('today');

    if (typeof window.refreshDiscoveryCatalog === 'function') {
      window.refreshDiscoveryCatalog({ fresh: true });
    }

    // Show authoritative post-publish confirmation with immediate 1-tap Share offer
    var syncBanner = document.getElementById('vopsSyncBanner');
    if (syncBanner) {
      syncBanner.hidden = false;
      syncBanner.className = 'bs-feedback-banner bs-tone-ok';
      syncBanner.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">' +
        '<div><strong>✓ You’re published on BiteShark!</strong> Confirmed at <strong>' +
        vEsc(out.data.live_service.location) +
        '</strong>' +
        (out.data.live_service.expires_at
          ? ' (auto-expires ' + vEsc(formatPacificTimeFromIso(out.data.live_service.expires_at)) + ')'
          : '') +
        '.</div>' +
        '<button type="button" class="secondary vops-inline-btn" style="min-height:40px!important;padding:6px 13px!important" onclick="shareOwnerLocation()">📤 Share my spot</button>' +
        '</div>';
    }
    if (typeof window.toast === 'function') {
      window.toast(
        state.checkin.mode === 'serving_now' ? 'You are live on BiteShark!' : 'Opening time published on BiteShark'
      );
    }
  }

  // ===========================================================================
  // QUICK TODAY'S HOURS MODAL & SERVICE LIFECYCLE TRANSITIONS
  // ===========================================================================
  function openHoursModal() {
    var snap = state.snapshot;
    if (snap && (snap.preview_read_only || !snap.can_mutate)) return;
    var oInp = document.getElementById('vopsQuickOpens');
    var cInp = document.getElementById('vopsQuickCloses');
    var errEl = document.getElementById('vopsQuickHoursError');
    if (errEl) {
      errEl.hidden = true;
      errEl.textContent = '';
    }
    var hp = (snap && snap.hours_prepopulation) || {};
    var live = (snap && snap.live_service) || {};
    if (oInp) oInp.value = live.opens_at || hp.opens_at || '11:00';
    if (cInp) cInp.value = live.closes_at || hp.closes_at || '20:00';
    openModalById('vendorHoursModal', '#vopsQuickCloses', closeHoursModal);
  }

  function closeHoursModal() {
    closeModalById('vendorHoursModal');
  }

  function extendQuickClosing(deltaMinutes) {
    var cInp = document.getElementById('vopsQuickCloses');
    if (!cInp || !cInp.value) return;
    var m = /^([01]\d|2[0-3]):([0-5]\d)/.exec(cInp.value);
    if (!m) return;
    var total = (Number(m[1]) * 60 + Number(m[2]) + deltaMinutes + 1440) % 1440;
    var nh = String(Math.floor(total / 60)).padStart(2, '0');
    var nm = String(total % 60).padStart(2, '0');
    cInp.value = nh + ':' + nm;
  }

  async function submitQuickHours(ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    if (state.quickHoursInFlight) return;
    var oInp = document.getElementById('vopsQuickOpens');
    var cInp = document.getElementById('vopsQuickCloses');
    var errEl = document.getElementById('vopsQuickHoursError');
    var btn = document.getElementById('vopsSaveQuickHoursBtn');
    var oVal = oInp ? oInp.value.trim() : '';
    var cVal = cInp ? cInp.value.trim() : '';
    if (!oVal || !cVal) {
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent = 'Enter both opening and closing times for today.';
      }
      return;
    }

    state.quickHoursInFlight = true;
    if (errEl) errEl.hidden = true;
    if (btn) {
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
    }

    var out = await vopsFetchJson('/api/vendor/service-status', {
      method: 'POST',
      body: {
        vendor_id: currentVendorId(),
        action: 'update_hours',
        opens_at: oVal,
        closes_at: cVal
      }
    });

    state.quickHoursInFlight = false;
    if (btn) {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
    }

    if (!out.ok) {
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent = out.error;
      }
      return;
    }

    state.snapshot = out.data;
    syncSnapshotIntoCatalog(out.data.customer_listing);
    renderHeaderFromSnapshot(out.data);
    renderTodayPanel(out.data);
    renderScheduleAndSavedSpots(out.data);
    closeHoursModal();
    if (typeof window.refreshDiscoveryCatalog === 'function') {
      window.refreshDiscoveryCatalog({ fresh: true });
    }
    if (typeof window.toast === 'function') window.toast("Today's hours updated");
  }

  function openEndServiceModal() {
    var snap = state.snapshot;
    if (snap && (snap.preview_read_only || !snap.can_mutate)) return;
    var errEl = document.getElementById('vopsEndServiceError');
    if (errEl) {
      errEl.hidden = true;
      errEl.textContent = '';
    }
    openModalById('vendorEndServiceModal', '#vopsConfirmEndServiceBtn', closeEndServiceModal);
  }

  function closeEndServiceModal() {
    closeModalById('vendorEndServiceModal');
  }

  async function confirmEndService() {
    var btn = document.getElementById('vopsConfirmEndServiceBtn');
    var errEl = document.getElementById('vopsEndServiceError');
    if (state.lifecycleInFlight) return;
    state.lifecycleInFlight = true;
    if (btn) {
      btn.disabled = true;
      btn.setAttribute('aria-busy', 'true');
    }
    var out = await vopsFetchJson('/api/vendor/service-status', {
      method: 'POST',
      body: { vendor_id: currentVendorId(), action: 'end_service' }
    });
    state.lifecycleInFlight = false;
    if (btn) {
      btn.disabled = false;
      btn.removeAttribute('aria-busy');
    }
    if (!out.ok) {
      if (errEl) {
        errEl.hidden = false;
        errEl.textContent = out.error;
      }
      return;
    }
    state.snapshot = out.data;
    syncSnapshotIntoCatalog(out.data.customer_listing);
    renderHeaderFromSnapshot(out.data);
    renderTodayPanel(out.data);
    renderScheduleAndSavedSpots(out.data);
    closeEndServiceModal();
    if (typeof window.refreshDiscoveryCatalog === 'function') {
      window.refreshDiscoveryCatalog({ fresh: true });
    }
    if (typeof window.toast === 'function') window.toast("Today's service ended");
  }

  async function transitionServiceStatus(action) {
    if (state.lifecycleInFlight) return;
    state.lifecycleInFlight = true;
    var vid = currentVendorId();
    var startedAtMs = Date.now();
    var out = await vopsFetchJson('/api/vendor/service-status', {
      method: 'POST',
      operationName: 'vendor.service.' + action,
      body: { vendor_id: vid, action: action }
    });

    var statusMatcher = function (probeSnap) {
      var ls = probeSnap && probeSnap.live_service;
      if (!ls) return false;
      var obsMs = ls.observed_at ? Date.parse(ls.observed_at) : 0;
      if (obsMs < startedAtMs - 3000) return false;
      if (action === 'pause') return ls.status_key === 'paused';
      if (action === 'sold_out') return ls.status_key === 'sold_out';
      if (action === 'resume' || action === 'start_service') return ls.status_key === 'live_serving';
      return false;
    };

    if (!out.ok && out.uncertainWrite) {
      var recon = await reconcileUncertainMutation(vid, statusMatcher);
      if (recon.state === 'committed' && recon.snapshot) {
        out = { ok: true, status: 200, data: recon.snapshot, reconciled: true };
      } else if (recon.state === 'uncertain') {
        state.lifecycleInFlight = false;
        state.uncertainMutation = {
          kind: 'service_status',
          vendorId: vid,
          startedAtMs: startedAtMs,
          matcher: statusMatcher
        };
        var uncertainBanner = document.getElementById('vopsSyncBanner');
        if (uncertainBanner) {
          uncertainBanner.hidden = false;
          uncertainBanner.className = 'bs-feedback-banner bs-tone-warn';
          uncertainBanner.innerHTML =
            '<strong>Connection dropped before confirmation:</strong> We could not verify whether your status update went live. ' +
            '<button type="button" class="secondary vops-inline-btn" id="vopsVerifyUncertainStatusBtn" onclick="window.bitesharkVendorOps.verifyUncertainStatus()">↻ Verify live status</button>';
        }
        return;
      }
    }

    state.lifecycleInFlight = false;
    if (!out.ok) {
      var syncBanner = document.getElementById('vopsSyncBanner');
      if (syncBanner) {
        syncBanner.hidden = false;
        syncBanner.className = 'bs-feedback-banner bs-tone-err';
        syncBanner.innerHTML = '<strong>Status update failed:</strong> ' + vEsc(out.error);
      }
      if (typeof window.toast === 'function') window.toast(out.error);
      return;
    }
    state.snapshot = out.data;
    state.lastLoadedAtMs = Date.now();
    state.uncertainMutation = null;
    syncSnapshotIntoCatalog(out.data.customer_listing);
    renderSyncAndOfflineBanner();
    renderHeaderFromSnapshot(out.data);
    renderTodayPanel(out.data);
    renderScheduleAndSavedSpots(out.data);

    // Provide immediate 1-tap Undo recovery banner after Pause or Sold Out
    if (action === 'pause' || action === 'sold_out') {
      var undoBanner = document.getElementById('vopsSyncBanner');
      if (undoBanner) {
        undoBanner.hidden = false;
        undoBanner.className = 'bs-feedback-banner bs-tone-warn';
        undoBanner.innerHTML =
          '<div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px">' +
          '<div><strong>' +
          (action === 'sold_out' ? '🚫 Marked sold out for today.' : '⏸ Walk-up service paused.') +
          '</strong> Customers no longer see you in Open Now.</div>' +
          '<button type="button" class="secondary vops-inline-btn" id="vopsUndoStatusBtn" onclick="window.bitesharkVendorOps.transitionServiceStatus(\'resume\')">↩ Undo — Resume serving</button>' +
          '</div>';
      }
    }

    if (typeof window.refreshDiscoveryCatalog === 'function') {
      window.refreshDiscoveryCatalog({ fresh: true });
    }
    if (typeof window.toast === 'function') {
      var msg =
        action === 'pause'
          ? 'Walk-up service paused'
          : action === 'sold_out'
            ? 'Marked sold out for today'
            : action === 'start_service'
              ? 'You are live on BiteShark!'
              : 'Service resumed — you are live!';
      window.toast(msg);
    }
  }

  // ===========================================================================
  // SHORTCUTS, SAVED SPOTS, WEEKLY HOURS & CATERING DECOUPLING
  // ===========================================================================
  function openKitchenQueueShortcut() {
    switchTab('customers');
    var card = document.getElementById('vopsPagerOwnerCard');
    if (card && typeof card.scrollIntoView === 'function') {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    var ticketInp = document.getElementById('pagerTicket');
    if (ticketInp && !ticketInp.disabled) {
      setTimeout(function () {
        ticketInp.focus();
      }, 60);
    }
  }

  function openInquiriesShortcut() {
    switchTab('customers');
    var card = document.getElementById('vopsInquiriesCard');
    if (card && typeof card.scrollIntoView === 'function') {
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function toggleSavedSpotForm(forceShow) {
    var form = document.getElementById('vopsSavedSpotForm');
    if (!form) return;
    var show = typeof forceShow === 'boolean' ? forceShow : form.hidden;
    form.hidden = !show;
    if (show) {
      document.getElementById('vopsSavedSpotEditId').value = '';
      document.getElementById('vopsSavedSpotLabel').value = '';
      document.getElementById('vopsSavedSpotAddress').value = '';
      document.getElementById('vopsSavedSpotNote').value = '';
      document.getElementById('vopsSavedSpotOpens').value = '';
      document.getElementById('vopsSavedSpotCloses').value = '';
      document.getElementById('vopsSavedSpotLat').value = '';
      document.getElementById('vopsSavedSpotLng').value = '';
      var msg = document.getElementById('vopsSavedSpotMsg');
      if (msg) msg.hidden = true;
      document.getElementById('vopsSavedSpotLabel').focus();
    }
  }

  function populateSavedSpotForm(spot) {
    var form = document.getElementById('vopsSavedSpotForm');
    if (!form) return;
    form.hidden = false;
    document.getElementById('vopsSavedSpotEditId').value = spot.id || '';
    document.getElementById('vopsSavedSpotLabel').value = spot.label || '';
    document.getElementById('vopsSavedSpotAddress').value = spot.location_text || '';
    document.getElementById('vopsSavedSpotNote').value = spot.location_note || '';
    document.getElementById('vopsSavedSpotOpens').value = spot.usual_opens_at || '';
    document.getElementById('vopsSavedSpotCloses').value = spot.usual_closes_at || '';
    document.getElementById('vopsSavedSpotLat').value = spot.lat != null ? String(spot.lat) : '';
    document.getElementById('vopsSavedSpotLng').value = spot.lng != null ? String(spot.lng) : '';
    document.getElementById('vopsSavedSpotLabel').focus();
  }

  function fillSavedSpotGps() {
    if (!navigator.geolocation) {
      if (typeof window.toast === 'function') window.toast('GPS is not available on this device');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        document.getElementById('vopsSavedSpotLat').value = pos.coords.latitude.toFixed(6);
        document.getElementById('vopsSavedSpotLng').value = pos.coords.longitude.toFixed(6);
        if (typeof window.toast === 'function') window.toast('GPS coordinates added to saved spot');
      },
      function () {
        if (typeof window.toast === 'function') window.toast('Could not read GPS — coordinates remain optional');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function submitSavedSpot(ev) {
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    if (state.savedSpotInFlight) return;
    var msgEl = document.getElementById('vopsSavedSpotMsg');
    var btn = document.getElementById('vopsSavedSpotSaveBtn');
    var payload = {
      vendor_id: currentVendorId(),
      id: document.getElementById('vopsSavedSpotEditId').value.trim() || undefined,
      label: document.getElementById('vopsSavedSpotLabel').value.trim(),
      location_text: document.getElementById('vopsSavedSpotAddress').value.trim(),
      location_note: document.getElementById('vopsSavedSpotNote').value.trim() || null,
      usual_opens_at: document.getElementById('vopsSavedSpotOpens').value || null,
      usual_closes_at: document.getElementById('vopsSavedSpotCloses').value || null,
      lat: document.getElementById('vopsSavedSpotLat').value.trim() || null,
      lng: document.getElementById('vopsSavedSpotLng').value.trim() || null
    };

    state.savedSpotInFlight = true;
    if (btn) btn.disabled = true;
    var out = await vopsFetchJson('/api/vendor/saved-locations', { method: 'POST', body: payload });
    state.savedSpotInFlight = false;
    if (btn) btn.disabled = false;

    if (!out.ok) {
      if (msgEl) {
        msgEl.hidden = false;
        msgEl.textContent = '✕ ' + out.error;
      }
      return;
    }

    if (state.snapshot) {
      state.snapshot.saved_locations = out.data.saved_locations || [];
      renderScheduleAndSavedSpots(state.snapshot);
    }
    toggleSavedSpotForm(false);
    if (typeof window.toast === 'function') window.toast('Saved spot ready for 1-tap check-in');
  }

  async function deleteSavedSpot(spotId) {
    if (!spotId || state.savedSpotInFlight) return;
    state.savedSpotInFlight = true;
    var out = await vopsFetchJson('/api/vendor/saved-locations/delete', {
      method: 'POST',
      body: { vendor_id: currentVendorId(), id: spotId }
    });
    state.savedSpotInFlight = false;
    if (!out.ok) {
      if (typeof window.toast === 'function') window.toast(out.error);
      return;
    }
    if (state.snapshot) {
      state.snapshot.saved_locations = out.data.saved_locations || [];
      renderScheduleAndSavedSpots(state.snapshot);
    }
    if (typeof window.toast === 'function') window.toast('Saved spot removed');
  }

  function copyMondayToWeekdays() {
    var host = document.getElementById('vopsWeeklyHoursRows');
    if (!host) return;
    var monEn = host.querySelector('[data-wk-enabled="Mon"]');
    var monO = host.querySelector('[data-wk-opens="Mon"]');
    var monC = host.querySelector('[data-wk-closes="Mon"]');
    if (!monEn || !monO || !monC) return;
    ['Tue', 'Wed', 'Thu', 'Fri'].forEach(function (k) {
      var en = host.querySelector('[data-wk-enabled="' + k + '"]');
      var o = host.querySelector('[data-wk-opens="' + k + '"]');
      var c = host.querySelector('[data-wk-closes="' + k + '"]');
      if (en) {
        en.checked = monEn.checked;
        if (typeof en.onchange === 'function') en.onchange();
      }
      if (o) o.value = monO.value;
      if (c) c.value = monC.value;
    });
  }

  async function saveWeeklyHours() {
    if (state.weeklyInFlight) return;
    var host = document.getElementById('vopsWeeklyHoursRows');
    var msgEl = document.getElementById('vopsWeeklyHoursMsg');
    var btn = document.getElementById('vopsSaveWeeklyHoursBtn');
    if (!host) return;

    var days = {};
    WEEKDAYS.forEach(function (d) {
      var en = host.querySelector('[data-wk-enabled="' + d.key + '"]');
      var o = host.querySelector('[data-wk-opens="' + d.key + '"]');
      var c = host.querySelector('[data-wk-closes="' + d.key + '"]');
      var isOn = Boolean(en && en.checked);
      days[d.key] = {
        enabled: isOn,
        opens: isOn && o ? o.value : null,
        closes: isOn && c ? c.value : null
      };
    });

    state.weeklyInFlight = true;
    if (btn) btn.disabled = true;
    if (msgEl) msgEl.hidden = true;

    var out = await vopsFetchJson('/api/vendor/weekly-hours', {
      method: 'POST',
      body: { vendor_id: currentVendorId(), days: days }
    });

    state.weeklyInFlight = false;
    if (btn) btn.disabled = false;

    if (!out.ok) {
      if (msgEl) {
        msgEl.hidden = false;
        msgEl.textContent = '✕ ' + out.error;
      }
      return;
    }

    state.snapshot = out.data;
    syncSnapshotIntoCatalog(out.data.customer_listing);
    renderHeaderFromSnapshot(out.data);
    renderTodayPanel(out.data);
    renderScheduleAndSavedSpots(out.data);
    if (msgEl) {
      msgEl.hidden = false;
      msgEl.textContent = '✓ Regular weekly hours saved.';
    }
    if (typeof window.refreshDiscoveryCatalog === 'function') {
      window.refreshDiscoveryCatalog({ fresh: true });
    }
    if (typeof window.toast === 'function') window.toast('Regular weekly hours saved');
  }

  async function toggleGlobalCateringAvailability(accepting) {
    var snap = state.snapshot;
    if (!snap || !snap.business) return;
    var msgEl = document.getElementById('vopsCateringMsg');
    var toggle = document.getElementById('vopsCateringGlobalToggle');
    if (toggle) toggle.disabled = true;
    try {
      var res = await fetch('/api/owner/profile', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          truck_id: snap.vendor_id,
          display_name: snap.business.name,
          cuisine: snap.business.cuisine,
          description: snap.business.description,
          accepting_bookings: Boolean(accepting)
        })
      });
      var data = await res.json().catch(function () {
        return null;
      });
      if (!res.ok) {
        throw new Error((data && data.error) || 'Could not update catering availability.');
      }
      if (msgEl) {
        msgEl.hidden = false;
        msgEl.textContent = accepting
          ? '✓ Accepting future private event inquiries.'
          : '✓ Future private event inquiries paused.';
      }
      await loadOperations(snap.vendor_id);
      if (typeof window.refreshDiscoveryCatalog === 'function') {
        window.refreshDiscoveryCatalog({ fresh: true });
      }
    } catch (err) {
      if (toggle) toggle.checked = !accepting;
      if (msgEl) {
        msgEl.hidden = false;
        msgEl.textContent = '✕ ' + (err.message || 'Could not update catering availability.');
      }
    } finally {
      if (toggle && snap.can_edit_business && !snap.preview_read_only) toggle.disabled = false;
    }
  }

  function onScheduleOpenCheckboxChange() {
    // Do NOT immediately mutate live walk-up status when the vendor is editing a future date in the Schedule tab!
    // Saving happens explicitly when the vendor clicks "Save date schedule" (`saveOwnerSchedule`).
  }

  function isAnyModalOpen() {
    return Boolean(document.querySelector('.modal-backdrop.show'));
  }

  function isOwnerScreenActive() {
    var ownerScreen = document.getElementById('ownerScreen');
    return Boolean(ownerScreen && ownerScreen.classList.contains('active'));
  }

  function maybeSilentVisibilityRefresh() {
    if (document.hidden || state.isOffline || state.loading || state.checkin.inFlight || state.lifecycleInFlight) return;
    if (!isOwnerScreenActive() || isAnyModalOpen()) return;
    if (Date.now() - state.lastLoadedAtMs < 15000) return;
    loadOperations(currentVendorId(), { silent: true });
  }

  function tickLiveCountdownAndExpiry() {
    if (!isOwnerScreenActive() || !state.snapshot || !state.snapshot.live_service) return;
    var ls = state.snapshot.live_service;
    if (!ls.has_active_checkin || !ls.expires_at) return;
    var expMs = Date.parse(ls.expires_at);
    if (!Number.isFinite(expMs)) return;
    var remainingMs = expMs - Date.now();
    if (remainingMs <= 0) {
      if (!state.isOffline && !state.loading && !isAnyModalOpen()) {
        loadOperations(currentVendorId(), { silent: true });
      }
      return;
    }
    var nextMins = Math.max(1, Math.round(remainingMs / 60000));
    ls.remaining_minutes = nextMins;
    var remEl = document.getElementById('vopsLiveRemainingText');
    if (remEl && ls.status_key === 'live_serving') {
      var formatted = formatRemainingDuration(nextMins);
      remEl.textContent = formatted ? '(' + formatted + ')' : '';
    }
  }

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) {
      tickLiveCountdownAndExpiry();
      maybeSilentVisibilityRefresh();
    }
  });

  window.addEventListener('focus', function () {
    tickLiveCountdownAndExpiry();
    maybeSilentVisibilityRefresh();
  });

  window.addEventListener('hashchange', function () {
    if (!isOwnerScreenActive()) return;
    var m = /^#vendor-(today|schedule|customers|business)$/i.exec(window.location.hash || '');
    if (m) {
      var targetTab = m[1].toLowerCase();
      if (targetTab !== state.activeTab) {
        switchTab(targetTab, { syncHash: false });
      }
    }
  });

  setInterval(tickLiveCountdownAndExpiry, 30000);

  window.addEventListener('online', function () {
    state.isOffline = false;
    renderSyncAndOfflineBanner();
    if (isOwnerScreenActive()) {
      if (state.uncertainMutation) {
        verifyUncertainStatus();
      } else {
        loadOperations(currentVendorId(), { silent: true });
      }
    }
  });

  window.addEventListener('offline', function () {
    state.isOffline = true;
    renderSyncAndOfflineBanner();
  });

  window.bitesharkVendorOps = {
    switchTab: switchTab,
    loadOperations: loadOperations,
    loadForVendor: function (vendorId, opts) {
      return loadOperations(vendorId, opts);
    },
    refresh: function () {
      return loadOperations(currentVendorId());
    },
    verifyUncertainStatus: verifyUncertainStatus,
    tickLiveCountdownAndExpiry: tickLiveCountdownAndExpiry,
    syncBodyScreenClass: syncBodyScreenClass,
    openCheckinModal: openCheckinModal,
    closeCheckinModal: closeCheckinModal,
    requestCheckinGps: requestCheckinGps,
    filterSpotSuggestions: filterSpotSuggestions,
    onManualLocationInput: onManualLocationInput,
    onManualCoordsInput: onManualCoordsInput,
    clearCheckinCoordinates: clearCheckinCoordinates,
    applyQuickNote: applyQuickNote,
    setCheckinMode: setCheckinMode,
    applyShiftPreset: applyShiftPreset,
    updateExpirationPreview: updateExpirationPreview,
    onRememberToggle: onRememberToggle,
    submitCheckin: submitCheckin,
    openHoursModal: openHoursModal,
    closeHoursModal: closeHoursModal,
    extendQuickClosing: extendQuickClosing,
    submitQuickHours: submitQuickHours,
    openEndServiceModal: openEndServiceModal,
    closeEndServiceModal: closeEndServiceModal,
    confirmEndService: confirmEndService,
    transitionServiceStatus: transitionServiceStatus,
    openKitchenQueueShortcut: openKitchenQueueShortcut,
    openInquiriesShortcut: openInquiriesShortcut,
    toggleSavedSpotForm: toggleSavedSpotForm,
    fillSavedSpotGps: fillSavedSpotGps,
    submitSavedSpot: submitSavedSpot,
    deleteSavedSpot: deleteSavedSpot,
    copyMondayToWeekdays: copyMondayToWeekdays,
    saveWeeklyHours: saveWeeklyHours,
    toggleGlobalCateringAvailability: toggleGlobalCateringAvailability,
    onScheduleOpenCheckboxChange: onScheduleOpenCheckboxChange,
    getSnapshot: function () {
      return state.snapshot;
    }
  };
})();
