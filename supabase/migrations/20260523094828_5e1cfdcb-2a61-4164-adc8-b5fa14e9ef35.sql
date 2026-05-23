
CREATE TABLE public.restaurants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  display_name text NOT NULL,
  registered_name text NOT NULL,
  fssai_license_number text NOT NULL,
  street_address text NOT NULL,
  latitude double precision NOT NULL,
  longitude double precision NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.health_inspections (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  inspection_date date NOT NULL,
  score_percentage integer NOT NULL CHECK (score_percentage BETWEEN 0 AND 100),
  hygiene_grade text NOT NULL CHECK (hygiene_grade IN ('A','B','C','F')),
  status text NOT NULL CHECK (status IN ('Passed','Notice Issued','Sealed')),
  violations text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.platform_listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  restaurant_id uuid NOT NULL REFERENCES public.restaurants(id) ON DELETE CASCADE,
  platform_name text NOT NULL CHECK (platform_name IN ('Swiggy','Zomato','UberEats')),
  external_store_id text NOT NULL,
  app_rating numeric(2,1) NOT NULL CHECK (app_rating BETWEEN 0 AND 5),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ON public.health_inspections (restaurant_id);
CREATE INDEX ON public.platform_listings (restaurant_id);

ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.health_inspections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public read restaurants" ON public.restaurants FOR SELECT USING (true);
CREATE POLICY "Public read inspections" ON public.health_inspections FOR SELECT USING (true);
CREATE POLICY "Public read listings" ON public.platform_listings FOR SELECT USING (true);
