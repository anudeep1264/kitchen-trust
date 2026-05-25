import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { X, Star, AlertOctagon, ShieldCheck, FileWarning, Truck, Cloud, FlaskConical, Zap, MessageSquare, Loader2, Radio } from "lucide-react";
import type { Restaurant } from "@/lib/kitchen-data";
import { isTransparencyGap } from "@/lib/kitchen-data";
import { getGooglePlacePulse, type PlacePulse } from "@/lib/google-pulse.functions";
import { StatusBadge } from "./Sidebar";
import { Sparkline } from "./Sparkline";

export function DetailDrawer({ restaurant, onClose }: { restaurant: Restaurant | null; onClose: () => void }) {
  const fetchPulse = useServerFn(getGooglePlacePulse);
  const [pulse, setPulse] = useState<PlacePulse | null>(null);
  const [pulseLoading, setPulseLoading] = useState(false);

  useEffect(() => {
    setPulse(null);
    if (!restaurant?.google_place_id) return;
    let cancelled = false;
    setPulseLoading(true);
    fetchPulse({ data: { placeId: restaurant.google_place_id } })
      .then((p) => { if (!cancelled) setPulse(p); })
      .catch(() => { if (!cancelled) setPulse({
        overall_google_rating: null, user_rating_count: null, sample_review_text: null,
        flagged_cleanliness_keywords: [], sentiment_discrepancy_weight: 0, source: "error",
      }); })
      .finally(() => { if (!cancelled) setPulseLoading(false); });
    return () => { cancelled = true; };
  }, [restaurant?.google_place_id, fetchPulse]);

  if (!restaurant) return null;
  const r = restaurant;
  const ins = r.inspection;
  const daysAgo = ins ? Math.floor((Date.now() - new Date(ins.inspection_date).getTime()) / 86400000) : null;
  const auditDate = ins?.last_chemical_audit
    ? new Date(ins.last_chemical_audit).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
    : null;
  const gap = isTransparencyGap(r);
  const liveOK = pulse?.source === "live";
  const googleRating = liveOK ? pulse!.overall_google_rating : r.overall_google_rating;
  const sampleReview = liveOK ? pulse!.sample_review_text : r.google?.sample_review_text ?? null;
  const flaggedKeywords = liveOK ? pulse!.flagged_cleanliness_keywords : r.google?.flagged_cleanliness_keywords ?? [];
  const discrepancyWeight = liveOK ? pulse!.sentiment_discrepancy_weight : r.google?.sentiment_discrepancy_weight ?? 0;
  const discrepancyPct = Math.round(discrepancyWeight * 100);
  const userRatingCount = liveOK ? pulse!.user_rating_count : null;

  return (
    <div className="fixed inset-0 z-[1500] flex justify-end pointer-events-none">
      <button onClick={onClose} className="absolute inset-0 bg-background/70 backdrop-blur-sm pointer-events-auto animate-in fade-in" aria-label="Close" />
      <div className={`relative pointer-events-auto w-full max-w-xl h-full bg-card border-l border-hairline overflow-y-auto animate-in slide-in-from-right ${gap ? "kt-pulse" : ""}`}>
        <header className="sticky top-0 bg-card/95 backdrop-blur border-b border-hairline px-6 py-4 flex items-start justify-between gap-3 z-10">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono truncate">{r.registered_name}</p>
            <h2 className="text-xl font-semibold truncate">{r.display_name}</h2>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">{r.street_address}</p>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className="text-[10px] font-mono text-muted-foreground">FSSAI · {r.fssai_license_number}</span>
              <span className="text-[10px] font-mono">{r.price_bucket}</span>
              {r.cloud_kitchen && (
                <span className="inline-flex items-center gap-1 text-[9px] font-medium px-1.5 py-0.5 rounded border bg-primary/15 text-primary border-primary/30 font-mono uppercase">
                  <Cloud className="h-3 w-3" /> Cloud Kitchen
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-accent shrink-0">
            <X className="h-5 w-5" />
          </button>
        </header>

        {gap && (
          <div className="mx-6 mt-4 rounded border-2 border-danger bg-danger/10 p-3 flex items-start gap-2">
            <Zap className="h-4 w-4 text-danger shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-danger font-mono uppercase tracking-wider">Critical Transparency Gap</p>
              <p className="text-xs text-danger/90 mt-0.5">High consumer ratings on Google ({r.overall_google_rating}★) contradict the latest health-inspection outcome.</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-px bg-hairline mt-4">
          {/* App Reality */}
          <section className="bg-card p-5 space-y-3">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono flex items-center gap-1.5">
              <Truck className="h-3 w-3" /> The App Reality
            </h3>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tabular-nums font-mono">{r.avg_rating || "—"}</span>
                <Star className="h-4 w-4 fill-warning text-warning" />
              </div>
              <p className="text-[10px] text-muted-foreground font-mono uppercase">Avg · {r.total_reviews.toLocaleString()} reviews</p>
            </div>
            <div className="space-y-1.5">
              {r.listings.map((l) => (
                <div key={l.platform_name + l.external_store_id} className="flex justify-between items-center text-sm py-1 border-b border-hairline last:border-0">
                  <div>
                    <div className="font-medium text-xs">{l.platform_name}</div>
                    <div className="text-[10px] text-muted-foreground font-mono">{l.app_review_count.toLocaleString()} · {l.price_bucket}</div>
                  </div>
                  <span className="flex items-center gap-1 text-warning text-sm font-mono">
                    <Star className="h-3 w-3 fill-warning" /> {l.app_rating.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Compliance Reality */}
          <section className="bg-card p-5 space-y-3">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono flex items-center gap-1.5">
              <ShieldCheck className="h-3 w-3" /> Compliance Reality
            </h3>
            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold tabular-nums font-mono">{ins?.score_percentage ?? "—"}<span className="text-sm text-muted-foreground">%</span></span>
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-muted font-mono">GRADE {ins?.hygiene_grade ?? "?"}</span>
              </div>
              <div className="mt-1">
                <Sparkline values={r.history.map((h) => h.score_percentage)} tone={ins?.status === "Sealed" || ins?.status === "Suspended" ? "danger" : "success"} width={140} height={28} />
                <p className="text-[10px] text-muted-foreground font-mono uppercase mt-0.5">Score trend (last {r.history.length})</p>
              </div>
            </div>
            <div className="space-y-1 text-xs">
              <Row label="Status"><StatusBadge status={ins?.status ?? "Unknown"} /></Row>
              <Row label="Last inspected"><span className="font-mono">{daysAgo !== null ? `${daysAgo}d ago` : "—"}</span></Row>
              <Row label={<span className="flex items-center gap-1"><FlaskConical className="h-3 w-3" /> Chemical audit</span>}>
                <span className="font-mono text-[11px]">{auditDate ?? "—"}</span>
              </Row>
            </div>
          </section>
        </div>

        {/* Google Maps Pulse */}
        <section className="p-6 border-t border-hairline">
          <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono flex items-center gap-1.5 mb-3">
            <MessageSquare className="h-3 w-3" /> Google Maps Pulse
          </h3>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="rounded border border-hairline bg-background p-3">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">Google Rating</div>
              <div className="text-2xl font-bold font-mono mt-1 flex items-center gap-1">
                {r.overall_google_rating?.toFixed(1) ?? "—"}
                <Star className="h-4 w-4 fill-warning text-warning" />
              </div>
            </div>
            <div className="rounded border border-hairline bg-background p-3">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">Place ID</div>
              <div className="text-xs font-mono mt-2 truncate" title={r.google_place_id ?? ""}>{r.google_place_id ?? "—"}</div>
            </div>
            <div className="rounded border border-hairline bg-background p-3">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">Discrepancy</div>
              <div className="mt-2 h-2 rounded bg-muted overflow-hidden">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${discrepancyPct}%`,
                    background: discrepancyPct > 60 ? "var(--danger)" : discrepancyPct > 30 ? "var(--warning)" : "var(--success)",
                  }}
                />
              </div>
              <div className="text-[10px] font-mono mt-1 tabular-nums">{discrepancyPct}%</div>
            </div>
          </div>

        {/* Google Maps Pulse */}
        <section className="p-6 border-t border-hairline">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono flex items-center gap-1.5">
              <MessageSquare className="h-3 w-3" /> Google Maps Pulse
            </h3>
            <SourceBadge loading={pulseLoading} pulse={pulse} hasPlaceId={!!r.google_place_id} />
          </div>
          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="rounded border border-hairline bg-background p-3">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">Google Rating</div>
              <div className="text-2xl font-bold font-mono mt-1 flex items-center gap-1">
                {googleRating?.toFixed(1) ?? "—"}
                <Star className="h-4 w-4 fill-warning text-warning" />
              </div>
              {userRatingCount != null && (
                <div className="text-[9px] font-mono text-muted-foreground mt-0.5">{userRatingCount.toLocaleString()} ratings</div>
              )}
            </div>
            <div className="rounded border border-hairline bg-background p-3">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">Place ID</div>
              <div className="text-xs font-mono mt-2 truncate" title={r.google_place_id ?? ""}>{r.google_place_id ?? "—"}</div>
            </div>
            <div className="rounded border border-hairline bg-background p-3">
              <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">Discrepancy</div>
              <div className="mt-2 h-2 rounded bg-muted overflow-hidden">
                <div
                  className="h-full transition-all"
                  style={{
                    width: `${discrepancyPct}%`,
                    background: discrepancyPct > 60 ? "var(--danger)" : discrepancyPct > 30 ? "var(--warning)" : "var(--success)",
                  }}
                />
              </div>
              <div className="text-[10px] font-mono mt-1 tabular-nums">{discrepancyPct}%</div>
            </div>
          </div>

          {sampleReview && (
            <blockquote className="text-xs italic border-l-2 border-primary/50 pl-3 text-muted-foreground mb-3">
              "{sampleReview}"
            </blockquote>
          )}

          {flaggedKeywords.length > 0 ? (
            <WordCloud words={flaggedKeywords} />
          ) : (
            <p className="text-xs text-success flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> No cleanliness keywords flagged in reviews.</p>
          )}

          {pulse?.source === "error" && (
            <p className="text-[10px] font-mono text-muted-foreground mt-2">Live fetch unavailable — showing cached signal.{pulse.error ? ` (${pulse.error.slice(0, 80)})` : ""}</p>
          )}
        </section>


        {/* Violations */}
        <section className="px-6 pb-6">
          <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-3">
            <FileWarning className="h-4 w-4 text-danger" /> Active Violations
          </h3>
          {ins && ins.violations.length > 0 ? (
            <ul className="space-y-2">
              {ins.violations.map((v, i) => (
                <li key={i} className="flex items-start gap-2 text-sm bg-danger/10 border border-danger/30 rounded p-3">
                  <AlertOctagon className="h-4 w-4 text-danger shrink-0 mt-0.5" />
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground bg-success/10 border border-success/30 rounded p-3 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-success" /> No active violations on record.
            </p>
          )}
        </section>

        {(ins?.status === "Sealed" || ins?.status === "Suspended") && (
          <div className="mx-6 mb-6 rounded border border-danger/40 bg-danger/15 p-4">
            <p className="text-sm font-semibold text-danger">⚠ This kitchen has been {ins.status.toLowerCase()} by health authorities.</p>
            <p className="text-xs text-danger/80 mt-1">It may still be listed and accepting orders on delivery apps.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-muted-foreground text-[11px] uppercase font-mono tracking-wider">{label}</span>
      <span>{children}</span>
    </div>
  );
}

function WordCloud({ words }: { words: string[] }) {
  // Weighted font size based on repetition order
  const counts = new Map<string, number>();
  words.forEach((w) => counts.set(w, (counts.get(w) ?? 0) + 1));
  const entries = Array.from(counts.entries());
  const max = Math.max(...entries.map(([, n]) => n));
  return (
    <div className="flex flex-wrap gap-2 items-baseline rounded border border-danger/30 bg-danger/5 p-3">
      <div className="w-full text-[9px] uppercase tracking-wider text-muted-foreground font-mono mb-1">
        Flagged cleanliness keywords
      </div>
      {entries.map(([w, n]) => {
        const scale = 0.85 + (n / max) * 0.9;
        return (
          <span
            key={w}
            className="font-mono text-danger font-semibold"
            style={{ fontSize: `${scale}rem`, opacity: 0.6 + (n / max) * 0.4 }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
}
