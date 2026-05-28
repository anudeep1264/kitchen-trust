import { supabase } from "@/integrations/supabase/client";

export type Status = "Passed" | "Notice Issued" | "Suspended" | "Sealed";
export type Grade = "A" | "B" | "C" | "F";

const CLOUD_KITCHEN_KEYWORDS = ["basement", "shared unit", "commissary", "cloud kitchen"];

export function isCloudKitchen(r: { street_address: string; display_name?: string }): boolean {
  const hay = `${r.street_address} ${r.display_name ?? ""}`.toLowerCase();
  return CLOUD_KITCHEN_KEYWORDS.some((k) => hay.includes(k));
}

export interface City {
  id: number;
  slug: string;
  city_name: string;
  country: string;
  continent: string | null;
  core_status: string | null;
  estimated_population: string | null;
  economic_significance: string | null;
  default_latitude: number;
  default_longitude: number;
  map_zoom_level: number;
}


export interface InspectionPoint {
  inspection_date: string;
  score_percentage: number;
  hygiene_grade: Grade;
  status: Status;
  violations: string[];
  last_chemical_audit: string | null;
}

export interface GoogleAnalysis {
  sample_review_text: string;
  flagged_cleanliness_keywords: string[];
  sentiment_discrepancy_weight: number;
}

export interface Restaurant {
  id: string;
  display_name: string;
  registered_name: string;
  fssai_license_number: string;
  street_address: string;
  latitude: number;
  longitude: number;
  city_id: number | null;
  google_place_id: string | null;
  overall_google_rating: number | null;
  aggregate_hygiene_score: number | null;
  establishment_type: string;
  google_maps_rating: number | null;
  total_google_reviews: number;
  cloud_kitchen: boolean;
  inspection: InspectionPoint | null;
  history: InspectionPoint[]; // newest -> oldest

  listings: {
    platform_name: string;
    external_store_id: string;
    app_rating: number;
    app_review_count: number;
    price_bucket: string;
  }[];
  google: GoogleAnalysis | null;
  avg_rating: number;
  total_reviews: number;
  price_bucket: string;
}

export async function fetchCities(): Promise<City[]> {
  const { data } = await supabase.from("cities" as any).select("*").order("id");
  return (data as any) ?? [];
}

export async function fetchAllRestaurants(): Promise<Restaurant[]> {
  const [{ data: restaurants }, { data: inspections }, { data: listings }, { data: google }] =
    await Promise.all([
      supabase.from("restaurants").select("*"),
      supabase.from("health_inspections").select("*").order("inspection_date", { ascending: false }),
      supabase.from("platform_listings").select("*"),
      supabase.from("google_reviews_analysis" as any).select("*"),
    ]);

  return (restaurants ?? []).map((r: any) => {
    const hist = (inspections ?? [])
      .filter((i: any) => i.restaurant_id === r.id)
      .map((i: any) => ({
        inspection_date: i.inspection_date,
        score_percentage: i.score_percentage,
        hygiene_grade: i.hygiene_grade as Grade,
        status: i.status as Status,
        violations: i.violations,
        last_chemical_audit: i.last_chemical_audit ?? null,
      }));
    const ls = (listings ?? []).filter((l: any) => l.restaurant_id === r.id);
    const avg = ls.length ? ls.reduce((s: number, l: any) => s + Number(l.app_rating), 0) / ls.length : 0;
    const reviews = ls.reduce((s: number, l: any) => s + (Number(l.app_review_count) || 0), 0);
    const priceBucket = ls[0]?.price_bucket ?? "—";
    const g = (google as any)?.find((x: any) => x.restaurant_id === r.id);
    return {
      ...r,
      establishment_type: r.establishment_type ?? "Restaurant",
      google_maps_rating: r.google_maps_rating ?? null,
      total_google_reviews: r.total_google_reviews ?? 0,
      cloud_kitchen: isCloudKitchen(r),
      inspection: hist[0] ?? null,
      history: hist,
      listings: ls.map((l: any) => ({
        platform_name: l.platform_name,
        external_store_id: l.external_store_id,
        app_rating: Number(l.app_rating),
        app_review_count: Number(l.app_review_count) || 0,
        price_bucket: l.price_bucket ?? "—",
      })),
      google: g
        ? {
            sample_review_text: g.sample_review_text,
            flagged_cleanliness_keywords: g.flagged_cleanliness_keywords ?? [],
            sentiment_discrepancy_weight: Number(g.sentiment_discrepancy_weight) || 0,
          }
        : null,
      avg_rating: Math.round(avg * 10) / 10,
      total_reviews: reviews,
      price_bucket: priceBucket,
    };
  });
}


export function pinTone(r: Restaurant): "pass" | "warn" | "fail" {
  const s = r.inspection?.status;
  if (s === "Sealed" || s === "Suspended") return "fail";
  if (s === "Notice Issued") return "warn";
  return "pass";
}

/** Aggregate per-city stats for global comparison widget. */
export interface CityStat {
  city: City;
  count: number;
  avg_hygiene: number;
  avg_google: number;
  closed: number;
  gaps: number;
}

export function computeCityStats(cities: City[], restaurants: Restaurant[]): CityStat[] {
  return cities
    .map((city) => {
      const rs = restaurants.filter((r) => r.city_id === city.id);
      const hyg = rs.filter((r) => r.inspection?.score_percentage != null);
      const g = rs.filter((r) => (r.overall_google_rating ?? r.google_maps_rating) != null);
      return {
        city,
        count: rs.length,
        avg_hygiene: hyg.length
          ? Math.round(hyg.reduce((s, r) => s + (r.inspection!.score_percentage), 0) / hyg.length)
          : 0,
        avg_google: g.length
          ? Math.round(
              (g.reduce((s, r) => s + (r.overall_google_rating ?? r.google_maps_rating ?? 0), 0) / g.length) * 10
            ) / 10
          : 0,
        closed: rs.filter((r) => r.inspection?.status === "Sealed" || r.inspection?.status === "Suspended").length,
        gaps: rs.filter((r) => isTransparencyGap(r)).length,
      };
    })
    .filter((s) => s.count > 0);
}


/**
 * Critical Transparency Gap: high Google stars but inspection failure.
 */
export function isTransparencyGap(r: Restaurant): boolean {
  const g = r.overall_google_rating ?? 0;
  if (g < 4.5) return false;
  const score = r.inspection?.score_percentage ?? 100;
  const status = r.inspection?.status;
  return score < 60 || status === "Suspended" || status === "Sealed";
}

/* ── Shared city comparison helpers ── */

export const STATUS_RANK: Record<string, number> = {
  "Global Financial Capital": 5,
  "Hyper-Populated Megacity": 4,
  "National Administrative Hub": 3,
  "Regional Hub": 2,
};

export function parsePopulation(p: string | null): number {
  if (!p) return 0;
  const m = p.match(/([\d.]+)\s*(M|million|K|thousand)?/i);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  const unit = (m[2] ?? "M").toLowerCase();
  if (unit.startsWith("k")) return n * 1_000;
  return n * 1_000_000;
}

export function formatPop(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return `${n}`;
}

/* ── List sort + bounds helpers (used by virtualized sidebar) ── */

export type SortKey = "rating" | "risk" | "distance";

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
  zoom: number;
}

export const MIN_BOUNDS_ZOOM = 11;

export function inBounds(r: Restaurant, b: MapBounds): boolean {
  return (
    r.latitude <= b.north &&
    r.latitude >= b.south &&
    r.longitude <= b.east &&
    r.longitude >= b.west
  );
}

export function sortRestaurants(
  rs: Restaurant[],
  key: SortKey,
  center?: [number, number] | null,
): Restaurant[] {
  const arr = rs.slice();
  if (key === "rating") {
    return arr.sort(
      (a, b) =>
        (b.overall_google_rating ?? b.google_maps_rating ?? b.avg_rating ?? 0) -
        (a.overall_google_rating ?? a.google_maps_rating ?? a.avg_rating ?? 0),
    );
  }
  if (key === "risk") {
    return arr.sort(
      (a, b) =>
        (a.inspection?.score_percentage ?? 999) -
        (b.inspection?.score_percentage ?? 999),
    );
  }
  if (key === "distance" && center) {
    const [clat, clng] = center;
    return arr.sort((a, b) => {
      const da = (a.latitude - clat) ** 2 + (a.longitude - clng) ** 2;
      const db = (b.latitude - clat) ** 2 + (b.longitude - clng) ** 2;
      return da - db;
    });
  }
  return arr;
}

