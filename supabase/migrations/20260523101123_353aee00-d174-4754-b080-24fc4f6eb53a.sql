ALTER TABLE public.platform_listings ADD COLUMN IF NOT EXISTS app_review_count integer NOT NULL DEFAULT 0;
ALTER TABLE public.platform_listings ADD COLUMN IF NOT EXISTS price_bucket text NOT NULL DEFAULT '₹₹';
ALTER TABLE public.health_inspections ADD COLUMN IF NOT EXISTS last_chemical_audit date;