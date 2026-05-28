import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Radio, Star, Hotel, BedDouble, Award, ShieldAlert } from "lucide-react";
import { getTravelIntel, type TravelIntel, type IntelSource } from "@/lib/travel-apis.functions";

export function TravelIntelPanel({ restaurantId }: { restaurantId: string }) {
  const fetchIntel = useServerFn(getTravelIntel);
  const [intel, setIntel] = useState<TravelIntel | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setIntel(null);
    setLoading(true);
    fetchIntel({ data: { restaurantId } })
      .then((d) => { if (!cancelled) setIntel(d); })
      .catch(() => { if (!cancelled) setIntel(null); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [restaurantId, fetchIntel]);

  if (loading) {
    return (
      <section className="px-6 py-5 border-t border-hairline flex items-center gap-2 text-xs text-muted-foreground font-mono">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading Tripadvisor · Hotels-API · HotelGrade…
      </section>
    );
  }
  if (!intel) return null;

  return (
    <>
      {/* Tripadvisor */}
      <section className="px-6 py-5 border-t border-hairline">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono flex items-center gap-1.5">
            <Award className="h-3 w-3" /> Tripadvisor Intelligence
          </h3>
          <SourcePill source={intel.tripadvisor.source} label="Tripadvisor" />
        </div>
        <div className="rounded border border-hairline bg-background p-3">
          <div className="flex items-center justify-between gap-3 mb-2">
            <div>
              <div className="text-2xl font-bold font-mono flex items-center gap-1">
                {intel.tripadvisor.overall_rating?.toFixed(1) ?? "—"}
                <Star className="h-4 w-4 fill-warning text-warning" />
              </div>
              <div className="text-[10px] font-mono text-muted-foreground">
                {intel.tripadvisor.total_review_count?.toLocaleString() ?? "—"} TA reviews
              </div>
            </div>
            <div className="text-right">
              <div className="inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#00aa6c]/15 text-[#00aa6c] border border-[#00aa6c]/30">
                <Award className="h-3 w-3" /> TA Badge
              </div>
              <div className="text-[10px] font-mono text-muted-foreground mt-1">
                {intel.tripadvisor.ranking_string ?? "—"}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1 mt-2">
            {intel.tripadvisor.subratings.map((s) => (
              <div key={s.name} className="text-center">
                <div className="text-sm font-bold font-mono tabular-nums">{s.value.toFixed(1)}</div>
                <div className="text-[8px] uppercase tracking-wider text-muted-foreground font-mono truncate">{s.name}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Makcorps Real-Time Room Deals */}
      <section className="px-6 py-5 border-t border-hairline">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono flex items-center gap-1.5">
            <BedDouble className="h-3 w-3" /> Real-Time Room Deals
          </h3>
          <SourcePill source={intel.makcorps.source} label="Hotels-API" />
        </div>
        <div className="rounded border border-hairline bg-background overflow-hidden">
          {intel.makcorps.quotes.map((q, i) => (
            <div
              key={q.vendor_name}
              className={`flex items-center justify-between px-3 py-2 text-sm ${i === 0 ? "bg-success/10" : ""} ${i < intel.makcorps.quotes.length - 1 ? "border-b border-hairline" : ""}`}
            >
              <div className="flex items-center gap-2">
                <Hotel className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="font-medium text-xs">{q.vendor_name}</span>
                {i === 0 && (
                  <span className="text-[8px] font-mono uppercase tracking-wider px-1 rounded bg-success/20 text-success">Best</span>
                )}
              </div>
              <div className="text-right">
                <div className="font-mono text-sm font-semibold tabular-nums">{q.room_price}</div>
                <div className="text-[9px] font-mono text-muted-foreground">+{q.service_tax} tax</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* HotelGrade */}
      <section className="px-6 py-5 border-t border-hairline">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono flex items-center gap-1.5">
            <ShieldAlert className="h-3 w-3" /> HotelGrade Structural Audit
          </h3>
          <SourcePill source={intel.hotelgrade.source} label="HotelGrade" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded border border-hairline bg-background p-3">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">Quality Tier</div>
            <div className="text-base font-bold mt-1">{intel.hotelgrade.hotel_quality_tier ?? "—"}</div>
          </div>
          <div className="rounded border border-hairline bg-background p-3">
            <div className="text-[9px] uppercase tracking-wider text-muted-foreground font-mono">Structural Score</div>
            <div className="text-base font-bold font-mono tabular-nums mt-1">{intel.hotelgrade.structural_audit_score ?? "—"}/100</div>
          </div>
        </div>
        <p className="text-[9px] font-mono text-muted-foreground mt-2 uppercase tracking-wider">
          Benchmark · {intel.hotelgrade.benchmark}
        </p>
      </section>
    </>
  );
}

function SourcePill({ source, label }: { source: IntelSource; label: string }) {
  const map: Record<IntelSource, { cls: string; text: string }> = {
    live: { cls: "text-success border-success/30 bg-success/10", text: `Live · ${label}` },
    cache: { cls: "text-primary border-primary/30 bg-primary/10", text: `Cached · ${label}` },
    synthetic: { cls: "text-warning border-warning/30 bg-warning/10", text: `Seeded · ${label}` },
    error: { cls: "text-danger border-danger/30 bg-danger/10", text: `Offline · ${label}` },
  };
  const v = map[source];
  return (
    <span className={`inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border ${v.cls}`}>
      <Radio className="h-3 w-3" /> {v.text}
    </span>
  );
}
