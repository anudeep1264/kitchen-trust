import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_maps";

const CLEANLINESS_KEYWORDS = [
  "dirty", "filthy", "unhygienic", "unclean", "smelly", "smell", "stink",
  "cockroach", "roach", "rat", "rats", "mouse", "rodent", "pest", "insect",
  "fly", "flies", "bug", "bugs", "mold", "mould", "moldy",
  "stale", "rotten", "spoiled", "expired", "bad food", "food poisoning",
  "sick", "vomit", "diarrhea", "ill",
  "hair", "hair in food",
  "messy", "grimy", "greasy", "sticky", "dust", "dusty",
  "bathroom", "toilet", "washroom",
  "raw", "undercooked",
];

export interface PlacePulse {
  overall_google_rating: number | null;
  user_rating_count: number | null;
  sample_review_text: string | null;
  flagged_cleanliness_keywords: string[];
  sentiment_discrepancy_weight: number;
  source: "live" | "mock" | "error";
  error?: string;
}

function analyzeReviews(reviews: Array<{ text?: { text?: string } | string }>): {
  flagged: string[];
  worstSnippet: string | null;
  discrepancy: number;
} {
  const flagged: string[] = [];
  let flaggedReviewCount = 0;
  let worst: { count: number; text: string } | null = null;

  for (const r of reviews) {
    const raw = typeof r.text === "string" ? r.text : r.text?.text ?? "";
    if (!raw) continue;
    const lower = raw.toLowerCase();
    const hitsInThisReview: string[] = [];
    for (const kw of CLEANLINESS_KEYWORDS) {
      if (lower.includes(kw)) hitsInThisReview.push(kw);
    }
    if (hitsInThisReview.length > 0) {
      flaggedReviewCount += 1;
      flagged.push(...hitsInThisReview);
      if (!worst || hitsInThisReview.length > worst.count) {
        worst = { count: hitsInThisReview.length, text: raw.slice(0, 280) };
      }
    }
  }

  const total = reviews.length || 1;
  // Weight 0..1: ratio of reviews mentioning cleanliness issues
  const discrepancy = Math.min(1, flaggedReviewCount / total);
  return { flagged, worstSnippet: worst?.text ?? null, discrepancy };
}

export const getGooglePlacePulse = createServerFn({ method: "POST" })
  .inputValidator((input) =>
    z.object({ placeId: z.string().min(1).max(255) }).parse(input)
  )
  .handler(async ({ data }): Promise<PlacePulse> => {
    const LOVABLE_API_KEY = process.env.LOVABLE_API_KEY;
    const GOOGLE_MAPS_API_KEY = process.env.GOOGLE_MAPS_API_KEY;
    if (!LOVABLE_API_KEY || !GOOGLE_MAPS_API_KEY) {
      return {
        overall_google_rating: null,
        user_rating_count: null,
        sample_review_text: null,
        flagged_cleanliness_keywords: [],
        sentiment_discrepancy_weight: 0,
        source: "error",
        error: "Google Maps connector not configured",
      };
    }

    try {
      const res = await fetch(
        `${GATEWAY_URL}/places/v1/places/${encodeURIComponent(data.placeId)}`,
        {
          headers: {
            Authorization: `Bearer ${LOVABLE_API_KEY}`,
            "X-Connection-Api-Key": GOOGLE_MAPS_API_KEY,
            "X-Goog-FieldMask": "id,rating,userRatingCount,reviews",
          },
        }
      );
      if (!res.ok) {
        const body = await res.text();
        console.error("Google Places API error:", res.status, body.slice(0, 500));
        return {
          overall_google_rating: null,
          user_rating_count: null,
          sample_review_text: null,
          flagged_cleanliness_keywords: [],
          sentiment_discrepancy_weight: 0,
          source: "error",
          error: "Live ratings temporarily unavailable",
        };
      }
      const json = (await res.json()) as {
        rating?: number;
        userRatingCount?: number;
        reviews?: Array<{ text?: { text?: string } }>;
      };
      const reviews = json.reviews ?? [];
      const { flagged, worstSnippet, discrepancy } = analyzeReviews(reviews);
      const fallbackSnippet =
        reviews[0]?.text?.text?.slice(0, 280) ?? null;

      return {
        overall_google_rating: json.rating ?? null,
        user_rating_count: json.userRatingCount ?? null,
        sample_review_text: worstSnippet ?? fallbackSnippet,
        flagged_cleanliness_keywords: flagged,
        sentiment_discrepancy_weight: discrepancy,
        source: "live",
      };
    } catch (err) {
      console.error("Google Places request failed:", err);
      return {
        overall_google_rating: null,
        user_rating_count: null,
        sample_review_text: null,
        flagged_cleanliness_keywords: [],
        sentiment_discrepancy_weight: 0,
        source: "error",
        error: "Live ratings temporarily unavailable",
      };
    }
  });
