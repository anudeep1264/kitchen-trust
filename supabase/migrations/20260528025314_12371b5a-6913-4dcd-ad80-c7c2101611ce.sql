
ALTER TABLE public.restaurants
  ADD COLUMN IF NOT EXISTS tripadvisor_location_id text,
  ADD COLUMN IF NOT EXISTS hotel_quality_tier text;

CREATE TABLE IF NOT EXISTS public.external_api_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  entity_ref text NOT NULL,
  payload jsonb NOT NULL,
  status_code integer NOT NULL DEFAULT 200,
  last_synced_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, entity_ref)
);

GRANT SELECT ON public.external_api_cache TO anon, authenticated;
GRANT ALL ON public.external_api_cache TO service_role;

ALTER TABLE public.external_api_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read external api cache"
ON public.external_api_cache FOR SELECT
USING (true);

CREATE INDEX IF NOT EXISTS external_api_cache_provider_ref_idx
  ON public.external_api_cache (provider, entity_ref);
