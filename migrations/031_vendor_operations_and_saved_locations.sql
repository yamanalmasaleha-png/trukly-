-- Migration 031: Vendor Operations Lifecycle, Decoupled Catering Availability, Regular Weekly Hours & Saved Locations
--
-- Additive, N-1 rollback-safe schema enhancements for the BiteShark Vendor Experience Redesign:
--   1. `public.vendor_saved_locations`: Vendor-scoped reusable check-in spots (e.g. "Friday Brewery",
--      "Saturday Farmers Market", "Downtown Santa Rosa") with strict coordinate bounds, accuracy
--      consistency checks, and `ENABLE` + `FORCE ROW LEVEL SECURITY` keyed to `app.vendor_id`
--      (with migrator/admin maintenance visibility). Never stores continuous GPS tracking history.
--   2. `public.truck_settings`: Adds nullable `service_status` ('serving', 'opening_later', 'paused',
--      'sold_out', 'ended') and `location_note` (<= 160 chars) for authoritative daily lifecycle state
--      and concise arrival/spot notes.
--   3. `public.owner_schedule`: Adds nullable `catering_unavailable` (`BOOLEAN`) so
--      date-specific walk-up hours/closures are decoupled from private-event catering blocks while
--      preserving 100% N-1 rollback and raw-SQL backward compatibility (`NULL` inherits `status = 'unavailable'`).
--   4. `public.owner_profiles`: Adds nullable `regular_weekly_hours` (`JSONB` object) so vendor owners
--      can maintain recurring Mon–Sun default hours without overwriting curated catalog seed columns.

-- 1. Vendor Saved Locations (strictly vendor-scoped with Forced RLS)
CREATE TABLE IF NOT EXISTS public.vendor_saved_locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id TEXT NOT NULL REFERENCES public.vendors(id) ON DELETE CASCADE,
  label TEXT NOT NULL CHECK (char_length(btrim(label)) BETWEEN 1 AND 80),
  location_text TEXT NOT NULL CHECK (char_length(btrim(location_text)) BETWEEN 2 AND 160),
  lat DOUBLE PRECISION CHECK (lat IS NULL OR (lat BETWEEN -90 AND 90)),
  lng DOUBLE PRECISION CHECK (lng IS NULL OR (lng BETWEEN -180 AND 180)),
  location_accuracy TEXT NOT NULL DEFAULT 'owner_text_only'
    CHECK (location_accuracy IN ('owner_reported_coords', 'owner_text_only', 'venue_address')),
  location_note TEXT CHECK (location_note IS NULL OR char_length(location_note) <= 160),
  usual_opens_at TIME,
  usual_closes_at TIME,
  last_used_at TIMESTAMPTZ,
  use_count INTEGER NOT NULL DEFAULT 0 CHECK (use_count >= 0),
  created_by TEXT NOT NULL CHECK (char_length(btrim(created_by)) BETWEEN 1 AND 128),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT vendor_saved_locations_coord_pair_chk CHECK (
    ((lat IS NULL) = (lng IS NULL))
    AND NOT (COALESCE(lat, 1) = 0 AND COALESCE(lng, 1) = 0)
  ),
  CONSTRAINT vendor_saved_locations_accuracy_coord_chk CHECK (
    (lat IS NULL AND location_accuracy = 'owner_text_only')
    OR (lat IS NOT NULL AND location_accuracy IN ('owner_reported_coords', 'venue_address'))
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS vendor_saved_locations_vendor_label_uidx
  ON public.vendor_saved_locations (vendor_id, lower(btrim(label)));

CREATE INDEX IF NOT EXISTS vendor_saved_locations_vendor_recent_idx
  ON public.vendor_saved_locations (vendor_id, last_used_at DESC NULLS LAST, updated_at DESC);

ALTER TABLE public.vendor_saved_locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vendor_saved_locations FORCE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS vendor_saved_locations_vendor_rls ON public.vendor_saved_locations;
CREATE POLICY vendor_saved_locations_vendor_rls ON public.vendor_saved_locations
  FOR ALL
  USING (
    (current_setting('app.vendor_id', true) <> '' AND vendor_id = current_setting('app.vendor_id', true))
    OR (
      (current_setting('app.admin_portal', true) = 'true' OR current_setting('app.auth_internal', true) = 'true')
      AND pg_has_role(
        current_user,
        (SELECT relowner FROM pg_class WHERE oid = 'public.vendor_saved_locations'::regclass),
        'MEMBER'
      )
    )
  )
  WITH CHECK (
    (current_setting('app.vendor_id', true) <> '' AND vendor_id = current_setting('app.vendor_id', true))
    OR (
      (current_setting('app.admin_portal', true) = 'true' OR current_setting('app.auth_internal', true) = 'true')
      AND pg_has_role(
        current_user,
        (SELECT relowner FROM pg_class WHERE oid = 'public.vendor_saved_locations'::regclass),
        'MEMBER'
      )
    )
  );

-- 2. Additive daily service lifecycle & operational note columns on `truck_settings`
ALTER TABLE public.truck_settings
  ADD COLUMN IF NOT EXISTS service_status TEXT,
  ADD COLUMN IF NOT EXISTS location_note TEXT;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'truck_settings_service_status_chk'
      AND conrelid = 'public.truck_settings'::regclass
  ) THEN
    ALTER TABLE public.truck_settings
      ADD CONSTRAINT truck_settings_service_status_chk
      CHECK (service_status IS NULL OR service_status IN ('serving', 'opening_later', 'paused', 'sold_out', 'ended'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'truck_settings_location_note_chk'
      AND conrelid = 'public.truck_settings'::regclass
  ) THEN
    ALTER TABLE public.truck_settings
      ADD CONSTRAINT truck_settings_location_note_chk
      CHECK (location_note IS NULL OR char_length(location_note) <= 160);
  END IF;
END
$$;

-- 3. Decouple private-event catering date block from walk-up schedule status on `owner_schedule`
--    (`NULL` inherits legacy `status = 'unavailable'` so N-1 rollbacks and raw SQL inserts remain compatible)
ALTER TABLE public.owner_schedule
  ADD COLUMN IF NOT EXISTS catering_unavailable BOOLEAN;

-- 4. Vendor-editable recurring weekly operating hours on `owner_profiles`
ALTER TABLE public.owner_profiles
  ADD COLUMN IF NOT EXISTS regular_weekly_hours JSONB;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'owner_profiles_regular_weekly_hours_chk'
      AND conrelid = 'public.owner_profiles'::regclass
  ) THEN
    ALTER TABLE public.owner_profiles
      ADD CONSTRAINT owner_profiles_regular_weekly_hours_chk
      CHECK (regular_weekly_hours IS NULL OR jsonb_typeof(regular_weekly_hours) = 'object');
  END IF;
END
$$;
