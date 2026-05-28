
CREATE INDEX IF NOT EXISTS restaurants_lat_idx ON public.restaurants (latitude);
CREATE INDEX IF NOT EXISTS restaurants_lng_idx ON public.restaurants (longitude);
CREATE INDEX IF NOT EXISTS restaurants_lat_lng_idx ON public.restaurants (latitude, longitude);
CREATE INDEX IF NOT EXISTS restaurants_city_idx ON public.restaurants (city_id);

CREATE OR REPLACE FUNCTION public.seed_dense_hotels(
  target_city_id integer,
  hotel_count integer,
  base_lat double precision,
  base_lng double precision,
  radius_deg double precision DEFAULT 0.08
)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $func$
DECLARE
  i integer;
  new_id uuid;
  lat double precision;
  lng double precision;
  rating double precision;
  reviews integer;
  hyg integer;
  status_v text;
  grade_v text;
  platforms text[] := ARRAY['Booking.com','Agoda','Expedia','Hotels.com','Trip.com'];
  type_v text;
  types text[] := ARRAY['Hotel','Boutique Hotel','Resort','Luxury Hotel','Business Hotel','Hostel'];
  street_pre text[] := ARRAY['MG','Brigade','Indiranagar','Park','5th','Madison','Broadway','Lex','Church','Lake'];
  street_suf text[] := ARRAY['Road','Avenue','Lane','Boulevard','Street','Plaza','Walk','Cross'];
  price_buckets text[] := ARRAY['$', '$$', '$$$', '$$$$'];
  tiers text[] := ARRAY['Luxury 5*','Premium 4*','Standard 3*','Budget 2*'];
  inserted integer := 0;
BEGIN
  FOR i IN 1..hotel_count LOOP
    lat := base_lat + (random() - 0.5) * radius_deg * 2;
    lng := base_lng + (random() - 0.5) * radius_deg * 2;
    rating := round((3.2 + random() * 1.8)::numeric, 1);
    reviews := (50 + (random() * 4500)::int);
    hyg := (40 + (random() * 60)::int);
    type_v := types[(1 + floor(random() * array_length(types,1)))::int];
    IF hyg >= 85 THEN status_v := 'Passed'; grade_v := 'A';
    ELSIF hyg >= 70 THEN status_v := 'Notice Issued'; grade_v := 'B';
    ELSIF hyg >= 55 THEN status_v := 'Notice Issued'; grade_v := 'C';
    ELSE status_v := (ARRAY['Suspended','Sealed'])[(1 + floor(random()*2))::int]; grade_v := 'F';
    END IF;

    INSERT INTO public.restaurants (
      display_name, registered_name, fssai_license_number, street_address,
      latitude, longitude, city_id, establishment_type,
      overall_google_rating, google_maps_rating, total_google_reviews,
      aggregate_hygiene_score, hotel_quality_tier
    ) VALUES (
      type_v || ' ' || street_pre[(1 + floor(random()*array_length(street_pre,1)))::int] || ' #' || i,
      'MOCK ' || target_city_id || '-' || i || ' Pvt Ltd',
      lpad((10000000000 + floor(random()*89999999999))::text, 11, '0'),
      (1 + floor(random()*250))::int || ' ' ||
        street_pre[(1 + floor(random()*array_length(street_pre,1)))::int] || ' ' ||
        street_suf[(1 + floor(random()*array_length(street_suf,1)))::int],
      lat, lng, target_city_id, type_v,
      rating, rating, reviews,
      hyg,
      tiers[(1 + floor(random()*4))::int]
    ) RETURNING id INTO new_id;

    INSERT INTO public.health_inspections (
      restaurant_id, inspection_date, score_percentage, hygiene_grade, status, violations, last_chemical_audit
    ) VALUES (
      new_id,
      (now() - (random() * interval '180 days'))::date,
      hyg, grade_v, status_v,
      CASE WHEN hyg < 70 THEN ARRAY['Improper food storage','Pest control gaps'] ELSE ARRAY[]::text[] END,
      (now() - (random() * interval '90 days'))::date
    );

    INSERT INTO public.platform_listings (restaurant_id, platform_name, external_store_id, app_rating, app_review_count, price_bucket)
    SELECT new_id, p, 'mock-' || new_id || '-' || p,
           round((rating + (random() - 0.5) * 0.6)::numeric, 1),
           (10 + (random()*800)::int),
           price_buckets[(1 + floor(random()*4))::int]
    FROM unnest(platforms[1:(2 + floor(random()*3))::int]) p;

    inserted := inserted + 1;
  END LOOP;
  RETURN inserted;
END;
$func$;
