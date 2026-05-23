import { supabase } from "@/integrations/supabase/client";

export type Status = "Passed" | "Notice Issued" | "Suspended" | "Sealed";
export type Grade = "A" | "B" | "C" | "F";

const CLOUD_KITCHEN_KEYWORDS = ["basement", "shared unit", "commissary", "cloud kitchen"];

export function isCloudKitchen(r: { street_address: string; display_name?: string }): boolean {
  const hay = `${r.street_address} ${r.display_name ?? ""}`.toLowerCase();
  return CLOUD_KITCHEN_KEYWORDS.some((k) => hay.includes(k));
}

export interface Restaurant {
  id: string;
  display_name: string;
  registered_name: string;
  fssai_license_number: string;
  street_address: string;
  latitude: number;
  longitude: number;
  cloud_kitchen: boolean;
  inspection: {
    inspection_date: string;
    score_percentage: number;
    hygiene_grade: Grade;
    status: Status;
    violations: string[];
    last_chemical_audit: string | null;
  } | null;
  listings: {
    platform_name: string;
    external_store_id: string;
    app_rating: number;
    app_review_count: number;
    price_bucket: string;
  }[];
  avg_rating: number;
  total_reviews: number;
  price_bucket: string;
}

export async function fetchAllRestaurants(): Promise<Restaurant[]> {
  const [{ data: restaurants }, { data: inspections }, { data: listings }] = await Promise.all([
    supabase.from("restaurants").select("*"),
    supabase.from("health_inspections").select("*").order("inspection_date", { ascending: false }),
    supabase.from("platform_listings").select("*"),
  ]);

  return (restaurants ?? []).map((r) => {
    const ins = inspections?.find((i) => i.restaurant_id === r.id) ?? null;
    const ls = (listings ?? []).filter((l) => l.restaurant_id === r.id);
    const avg = ls.length ? ls.reduce((s, l) => s + Number(l.app_rating), 0) / ls.length : 0;
    const reviews = ls.reduce((s, l) => s + (Number((l as any).app_review_count) || 0), 0);
    const priceBucket = ls[0]?.price_bucket ?? "—";
    return {
      ...r,
      cloud_kitchen: isCloudKitchen(r),
      inspection: ins
        ? {
            inspection_date: ins.inspection_date,
            score_percentage: ins.score_percentage,
            hygiene_grade: ins.hygiene_grade as Grade,
            status: ins.status as Status,
            violations: ins.violations,
            last_chemical_audit: (ins as any).last_chemical_audit ?? null,
          }
        : null,
      listings: ls.map((l) => ({
        platform_name: l.platform_name,
        external_store_id: l.external_store_id,
        app_rating: Number(l.app_rating),
        app_review_count: Number((l as any).app_review_count) || 0,
        price_bucket: (l as any).price_bucket ?? "—",
      })),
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
