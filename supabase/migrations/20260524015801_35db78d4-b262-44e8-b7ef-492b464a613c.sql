
-- Cities lookup
CREATE TABLE public.cities (
  id SERIAL PRIMARY KEY,
  city_name TEXT NOT NULL,
  country TEXT NOT NULL,
  default_latitude DOUBLE PRECISION NOT NULL,
  default_longitude DOUBLE PRECISION NOT NULL,
  map_zoom_level INTEGER NOT NULL DEFAULT 12,
  slug TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.cities ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read cities" ON public.cities FOR SELECT USING (true);

INSERT INTO public.cities (slug, city_name, country, default_latitude, default_longitude, map_zoom_level) VALUES
  ('blr', 'Bengaluru', 'India', 12.9716, 77.5946, 12),
  ('bom', 'Mumbai', 'India', 19.0760, 72.8777, 12),
  ('nyc', 'New York', 'United States', 40.7580, -73.9855, 12),
  ('lon', 'London', 'United Kingdom', 51.5074, -0.1278, 12);

-- Restaurants extensions
ALTER TABLE public.restaurants
  ADD COLUMN city_id INTEGER REFERENCES public.cities(id),
  ADD COLUMN google_place_id TEXT,
  ADD COLUMN overall_google_rating DOUBLE PRECISION,
  ADD COLUMN aggregate_hygiene_score INTEGER;

CREATE UNIQUE INDEX restaurants_google_place_id_key
  ON public.restaurants(google_place_id) WHERE google_place_id IS NOT NULL;
CREATE INDEX restaurants_city_id_idx ON public.restaurants(city_id);

-- Google reviews analysis
CREATE TABLE public.google_reviews_analysis (
  id BIGSERIAL PRIMARY KEY,
  restaurant_id UUID NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  sample_review_text TEXT NOT NULL,
  flagged_cleanliness_keywords TEXT[] NOT NULL DEFAULT '{}',
  sentiment_discrepancy_weight DOUBLE PRECISION NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX google_reviews_restaurant_id_idx ON public.google_reviews_analysis(restaurant_id);

ALTER TABLE public.google_reviews_analysis ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public read google reviews" ON public.google_reviews_analysis FOR SELECT USING (true);
