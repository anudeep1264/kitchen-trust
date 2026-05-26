
ALTER TABLE public.cities
  ADD COLUMN IF NOT EXISTS continent TEXT,
  ADD COLUMN IF NOT EXISTS core_status TEXT,
  ADD COLUMN IF NOT EXISTS estimated_population TEXT,
  ADD COLUMN IF NOT EXISTS economic_significance TEXT;

ALTER TABLE public.restaurants
  ADD COLUMN IF NOT EXISTS establishment_type TEXT NOT NULL DEFAULT 'Restaurant',
  ADD COLUMN IF NOT EXISTS google_maps_rating DOUBLE PRECISION,
  ADD COLUMN IF NOT EXISTS total_google_reviews INTEGER DEFAULT 0;

CREATE INDEX IF NOT EXISTS idx_restaurants_city_id ON public.restaurants(city_id);
CREATE INDEX IF NOT EXISTS idx_cities_continent ON public.cities(continent);
