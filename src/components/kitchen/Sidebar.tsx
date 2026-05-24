import { useMemo } from "react";
import { ShieldCheck, AlertTriangle, Star, MapPin, Cloud, Zap } from "lucide-react";
import type { Restaurant } from "@/lib/kitchen-data";
import { pinTone, isTransparencyGap } from "@/lib/kitchen-data";
import { Sparkline } from "./Sparkline";

export interface Filters {
  query: string;
  onlyClean: boolean;
  activeViolations: boolean;
  highRated: boolean;
  cloudKitchen: boolean;
  transparencyGap: boolean;
}

export function Sidebar({
  all,
  filtered,
  filters,
  setFilters,
  selectedId,
  onSelect,
  cityName,
}: {
  all: Restaurant[];
  filtered: Restaurant[];
  filters: Filters;
  setFilters: (f: Filters) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  cityName: string;
}) {
  const stats = useMemo(() => {
    const total = all.length;
    const clean = all.filter((r) => r.inspection?.status === "Passed").length;
    const closed = all.filter((r) => r.inspection?.status === "Sealed" || r.inspection?.status === "Suspended").length;
    const cloud = all.filter((r) => r.cloud_kitchen).length;
    const gap = all.filter((r) => isTransparencyGap(r)).length;
    return { total, clean, closed, cloud, gap, cleanPct: total ? Math.round((clean / total) * 100) : 0 };
  }, [all]);

  return (
    <aside className="flex flex-col h-full bg-card border-l border-hairline w-full md:w-[440px] shrink-0">
      <header className="px-5 py-4 border-b border-hairline">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Market</div>
            <h2 className="text-base font-semibold leading-tight">{cityName}</h2>
          </div>
          <div className="text-[10px] font-mono text-muted-foreground border border-hairline rounded px-2 py-1">
            LIVE · v3.2
          </div>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          <StatCard label="TRACKED" value={stats.total} />
          <StatCard label="CLEAN" value={`${stats.cleanPct}%`} tone="success" />
          <StatCard label="CLOSED" value={stats.closed} tone="danger" />
          <StatCard label="CLOUD" value={stats.cloud} />
          <StatCard label="GAPS" value={stats.gap} tone="danger" pulse={stats.gap > 0} />
        </div>
      </header>

      <div className="px-4 py-3 border-b border-hairline">
        <div className="flex flex-wrap gap-1.5">
          <Toggle active={filters.onlyClean} onClick={() => setFilters({ ...filters, onlyClean: !filters.onlyClean })}
                  icon={<ShieldCheck className="h-3 w-3" />} label="Clean" />
          <Toggle active={filters.activeViolations} onClick={() => setFilters({ ...filters, activeViolations: !filters.activeViolations })}
                  icon={<AlertTriangle className="h-3 w-3" />} label="Violations" />
          <Toggle active={filters.highRated} onClick={() => setFilters({ ...filters, highRated: !filters.highRated })}
                  icon={<Star className="h-3 w-3" />} label="4+ stars" />
          <Toggle active={filters.cloudKitchen} onClick={() => setFilters({ ...filters, cloudKitchen: !filters.cloudKitchen })}
                  icon={<Cloud className="h-3 w-3" />} label="Cloud" />
          <Toggle active={filters.transparencyGap} onClick={() => setFilters({ ...filters, transparencyGap: !filters.transparencyGap })}
                  icon={<Zap className="h-3 w-3" />} label="Gap" danger />
        </div>
      </div>

      <div className="px-4 pt-3 pb-2 text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-mono flex justify-between">
        <span>Entities</span><span>{filtered.length} / {all.length}</span>
      </div>

      <ul className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
        {filtered.map((r) => {
          const tone = pinTone(r);
          const active = selectedId === r.id;
          const gap = isTransparencyGap(r);
          const sparkTone = tone === "fail" ? "danger" : tone === "warn" ? "warning" : "success";
          return (
            <li key={r.id}>
              <button
                onClick={() => onSelect(r.id)}
                className={`w-full text-left rounded-md p-3 transition border ${
                  active ? "bg-accent border-primary" : "bg-transparent border-transparent hover:bg-accent/40 hover:border-hairline"
                } ${gap ? "kt-pulse" : ""}`}
              >
                <div className="flex items-start gap-3">
                  <span className={`kt-pin kt-pin-${tone} shrink-0`}>{r.inspection?.hygiene_grade ?? "?"}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium truncate text-sm">{r.display_name}</p>
                      <span className="text-[11px] text-muted-foreground flex items-center gap-0.5 font-mono">
                        <Star className="h-3 w-3 fill-warning text-warning" /> {r.overall_google_rating?.toFixed(1) ?? r.avg_rating ?? "—"}
                      </span>
                    </div>
                    <p className="text-[11px] text-muted-foreground truncate flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {r.street_address}
                    </p>
                    <div className="mt-1.5 flex items-end justify-between gap-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <StatusBadge status={r.inspection?.status ?? "Unknown"} />
                        <span className="text-[10px] font-mono text-muted-foreground">{r.price_bucket}</span>
                        {r.cloud_kitchen && (
                          <span className="inline-flex items-center gap-0.5 text-[9px] font-medium px-1 py-0.5 rounded border bg-primary/10 text-primary border-primary/30 font-mono uppercase">
                            <Cloud className="h-2.5 w-2.5" /> Cloud
                          </span>
                        )}
                        {gap && (
                          <span className="text-[9px] font-bold text-danger font-mono uppercase tracking-wider">
                            ⚠ Gap
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-mono text-muted-foreground tabular-nums">
                          {r.inspection?.score_percentage ?? "—"}
                        </span>
                        <Sparkline values={r.history.map((h) => h.score_percentage)} tone={sparkTone} width={56} height={18} />
                      </div>
                    </div>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
        {filtered.length === 0 && (
          <li className="p-6 text-center text-sm text-muted-foreground">No restaurants match these filters.</li>
        )}
      </ul>
    </aside>
  );
}

function StatCard({ label, value, tone, pulse }: { label: string; value: string | number; tone?: "success" | "danger"; pulse?: boolean }) {
  const cls = tone === "success" ? "text-success" : tone === "danger" ? "text-danger" : "text-foreground";
  return (
    <div className={`rounded bg-background border border-hairline p-2 ${pulse ? "kt-pulse" : ""}`}>
      <div className={`text-base font-bold tabular-nums font-mono ${cls}`}>{value}</div>
      <div className="text-[8px] uppercase tracking-[0.15em] text-muted-foreground font-mono">{label}</div>
    </div>
  );
}

function Toggle({ active, onClick, icon, label, danger }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; danger?: boolean }) {
  const activeCls = danger ? "bg-danger text-danger-foreground border-danger" : "bg-primary text-primary-foreground border-primary";
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded border transition font-medium ${
        active ? activeCls : "bg-transparent text-muted-foreground border-hairline hover:text-foreground hover:border-primary/50"
      }`}
    >
      {icon} {label}
    </button>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Passed: "bg-success/15 text-success border-success/30",
    "Notice Issued": "bg-warning/15 text-warning border-warning/30",
    Suspended: "bg-danger/15 text-danger border-danger/30",
    Sealed: "bg-danger/15 text-danger border-danger/30",
  };
  const cls = map[status] ?? "bg-muted text-muted-foreground border-hairline";
  return <span className={`inline-block text-[9px] font-medium px-1.5 py-0.5 rounded border font-mono uppercase tracking-wider ${cls}`}>{status}</span>;
}
