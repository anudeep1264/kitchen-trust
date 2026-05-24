# KitchenTrust Enterprise Overhaul — Plan

A large refactor touching DB schema, data layer, UI shell, and seed data. Broken into 4 phases so each one is reviewable.

---

## Phase 1 — Data model expansion (Supabase migration)

New / altered tables:

- **`cities`** (new lookup): `id serial pk`, `city_name`, `country`, `default_latitude`, `default_longitude`, `map_zoom_level`. Seeded with Bengaluru, Mumbai, New York, London.
- **`restaurants`** (altered): add `city_id int → cities.id`, `google_place_id text unique`, `overall_google_rating float`, `aggregate_hygiene_score int` (kept as a stored value, recomputed during seeding from inspections).
- **`google_reviews_analysis`** (new): `id bigserial pk`, `restaurant_id uuid → restaurants.id`, `sample_review_text`, `flagged_cleanliness_keywords text[]`, `sentiment_discrepancy_weight float`, `created_at`.
- Public-read RLS on the two new tables (consistent with existing posture documented in security memory).
- Index on `restaurants.city_id` and `google_reviews_analysis.restaurant_id`.

No destructive change to existing rows — `city_id` populated by the reseed step in Phase 4.

---

## Phase 2 — Premium UI shell (Bloomberg / Datadog feel)

Design system updates in `src/styles.css`:
- Deep graphite palette anchored on `bg-slate-950` equivalents in oklch tokens (`--background`, `--surface-1`, `--surface-2`).
- Razor-thin `border-slate-800/60`-style accents via a `--hairline` token.
- Neon status tokens (`--neon-pass`, `--neon-warn`, `--neon-fail`) for glowing pins/badges.
- Monospace stack (`JetBrains Mono` via Google Fonts) for data indices; keep Inter for body.

Layout / chrome:
- New `TopBar` component: brand mark · global search (filters list) · **city switcher dropdown** (drives a `cityId` context).
- Switching city updates the map center via `map.flyTo([lat,lng], zoom)` and re-filters restaurants.
- Sidebar cards redesigned as compact data tiles with: name, hygiene score gauge, neon status dot, mono-font score index, and a **micro sparkline** of last N inspection scores (lightweight inline SVG — no chart library needed).
- Detail drawer gets a new "Google Maps Pulse" section with sample review, flagged-keyword chips, Sentiment Discrepancy Index meter, and a word-cloud of flagged terms.
- Critical Transparency Gap rule: if `overall_google_rating ≥ 4.5` AND (`score_percentage < 60` OR status in `Suspended/Sealed`) → pulsing red border + label on card and drawer.

---

## Phase 3 — Maps & Google data

Two decisions to flag:

1. **Map engine.** Switching to Mapbox GL requires a Mapbox account + token. The dark-vector styled Leaflet wrapper (CartoDB Dark Matter tiles) gives 90% of the look with zero new keys. **Recommendation: stay on Leaflet + Dark Matter tiles + a small polygon overlay layer** for the named dining hubs (Indiranagar, Koramangala, BKC, Lower Parel, Manhattan, Brooklyn). I'll hand-author rough GeoJSON polygons in `src/lib/dining-hubs.ts`. If you'd rather use Mapbox, say the word and I'll swap it in Phase 3b.
2. **Google reviews data.** The product spec calls for real Google ratings + review text. The **Google Maps Platform connector** (gateway-managed) is the right path, but it needs you to click through the connect flow. For the initial build I'll seed `overall_google_rating`, `google_place_id`, and `google_reviews_analysis` from realistic mock data so the UI works end-to-end. Once you connect Google Maps, I'll add a server function that fetches live `places/v1/places/{placeId}` data and backfills the table. **Action requested: confirm you want the Google Maps connector wired in, and I'll trigger the connect dialog at the start of Phase 3.**

---

## Phase 4 — Reseeding across cities

Wipe existing rows and reseed ~18-24 restaurants:
- **Bengaluru** (~10): Karavalli (Vivanta), Gufha (Kumara Park), The Pump House, Lotus Pavilion (ITC Gardenia), The Bangalore Cafe, plus the existing Koramangala/Indiranagar set realigned.
- **Mumbai** (~6): BKC + Lower Parel — e.g., Masque, Yauatcha BKC, Bastian, The Bombay Canteen, Trèsind Mumbai, O Pedro.
- **New York** (~6): Manhattan + Brooklyn — e.g., Eleven Madison Park, Carbone, Katz's Deli, Lilia, Roberta's, Olmsted.

Each gets:
- Realistic lat/lng + Google place ID (mock until connector is live).
- 1–3 historical `health_inspections` rows (drives the sparkline).
- 1–2 `platform_listings` (Zomato/Swiggy in IN; DoorDash/UberEats in US).
- 1 `google_reviews_analysis` row with curated flagged keywords + sentiment weight, calibrated so a few entries hit the **Critical Transparency Gap** rule (high stars, low hygiene) — that's the whole product story.

---

## Technical notes (skip if non-technical)

- `restaurants.aggregate_hygiene_score` is materialized at seed time; if you want it dynamic later we can wrap it in a Postgres view or trigger.
- The sparkline is hand-rolled inline SVG (≤ 30 LOC) — avoids pulling in recharts on the sidebar's hot path.
- Word-cloud uses a simple weighted-font-size layout (no d3-cloud dependency).
- City context lives in route search params (`?city=blr`) so links are shareable and SSR-stable.
- Hydration mismatch in current build ("Sealed" vs "Suspended / Sealed") will be resolved as a side effect of the legend rewrite.

---

## What I need from you before I start

1. **Mapbox or Leaflet?** Default: Leaflet + Dark Matter (no new key needed).
2. **Google Maps connector — connect now, or stay on mock data for now?** Mock is faster; connector unlocks real ratings/reviews.

Reply with your picks (or "go with defaults") and I'll execute Phase 1 → 4.
