import { supabase } from "@/integrations/supabase/client";

export type Status = "Passed" | "Notice Issued" | "Sealed";
export type Grade = "A" | "B" | "C" | "F";

export interface Restaurant {
  id: string;
  display_name: string;
  registered_name: string;
  fssai_license_number: string;
  street_address: string;
  latitude: number;
  longitude: number;
  inspection: {
    inspection_date: string;
    score_percentage: number;
    hygiene_grade: Grade;
    status: Status;
    violations: string[];
  } | null;
  listings: {
    platform_name: string;
    external_store_id: string;
    app_rating: number;
  }[];
  avg_rating: number;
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
    return {
      ...r,
      inspection: ins
        ? {
            inspection_date: ins.inspection_date,
            score_percentage: ins.score_percentage,
            hygiene_grade: ins.hygiene_grade as Grade,
            status: ins.status as Status,
            violations: ins.violations,
          }
        : null,
      listings: ls.map((l) => ({
        platform_name: l.platform_name,
        external_store_id: l.external_store_id,
        app_rating: Number(l.app_rating),
      })),
      avg_rating: Math.round(avg * 10) / 10,
    };
  });
}

export function pinTone(r: Restaurant): "pass" | "warn" | "fail" {
  const s = r.inspection?.status;
  if (s === "Sealed") return "fail";
  if (s === "Notice Issued") return "warn";
  return "pass";
}
