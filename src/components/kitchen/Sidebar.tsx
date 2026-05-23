import { useMemo } from "react";
import { Search, ShieldCheck, AlertTriangle, Star, MapPin, Cloud } from "lucide-react";
import type { Restaurant } from "@/lib/kitchen-data";
import { pinTone } from "@/lib/kitchen-data";

export interface Filters {
  query: string;
  onlyClean: boolean;
  activeViolations: boolean;
  highRated: boolean;
  cloudKitchen: boolean;
}

export function Sidebar({
  all,
  filtered,
  filters,
  setFilters,
  selectedId,
  onSelect,
}: {
  all: Restaurant[];
  filtered: Restaurant[];
  filters: Filters;
  setFilters: (f: Filters) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const stats = useMemo(() => {
    const total = all.length;
    const clean = all.filter((r) => r.inspection?.status === "Passed").length;
    const closed = all.filter((r) => r.inspection?.status === "Sealed" || r.inspection?.status === "Suspended").length;
    const cloud = all.filter((r) => r.cloud_kitchen).length;
    return { total, clean, closed, cloud, cleanPct: total ? Math.round((clean / total) * 100) : 0 };
  }, [all]);

  return (
    <aside className="flex flex-col h-full bg-card border-l border-border w-full md:w-[420px] shrink-0">
      <header className="p-5 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground grid place-items-center font-bold">K</div>
          <div>
            <h1 className="text-lg font-semibold leading-tight">KitchenTrust</h1>
            <p className="text-xs text-muted-foreground">Bengaluru · Hygiene × Delivery intelligence</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 mt-4">
          <StatCard label="Tracked" value={stats.total.toString()} />
          <StatCard label="Clean" value={`${stats.cleanPct}%`} tone="success" />
          <StatCard label="Closed" value={stats.closed.toString()} tone="danger" />
          <StatCard label="Cloud" value={stats.cloud.toString()} />
        </div>
      </header>

      <div className="p-4 border-b border-border space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            value={filters.query}
            onChange={(e) => setFilters({ ...filters, query: e.target.value })}
            placeholder="Search by name or neighborhood…"
            className="w-full bg-input text-foreground rounded-md pl-9 pr-3 py-2 text-sm border border-border focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <Toggle
            active={filters.onlyClean}
            onClick={() => setFilters({ ...filters, onlyClean: !filters.onlyClean })}
            icon={<ShieldCheck className="h-3.5 w-3.5" />}
            label="Clean kitchens"
          />
          <Toggle
            active={filters.activeViolations}
            onClick={() => setFilters({ ...filters, activeViolations: !filters.activeViolations })}
            icon={<AlertTriangle className="h-3.5 w-3.5" />}
            label="Active violations"
          />
          <Toggle
            active={filters.highRated}
            onClick={() => setFilters({ ...filters, highRated: !filters.highRated })}
            icon={<Star className="h-3.5 w-3.5" />}
            label="4+ rated"
          />
          <Toggle
            active={filters.cloudKitchen}
            onClick={() => setFilters({ ...filters, cloudKitchen: !filters.cloudKitchen })}
            icon={<Cloud className="h-3.5 w-3.5" />}
            label="Cloud kitchens"
          />
        </div>
      </div>

      <div className="px-4 pt-3 pb-2 text-xs text-muted-foreground uppercase tracking-wide flex justify-between">
        <span>Restaurants</span><span>{filtered.length}</span>
      </div>

      <ul className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
        {filtered.map((r) => {
          const tone = pinTone(r);
          const active = selectedId === r.id;
          return (
            <li key={r.id}>
              <button
                onClick={() => onSelect(r.id)}
                className={`w-full text-left rounded-lg p-3 transition border ${
                  active ? "bg-accent border-primary" : "bg-transparent border-transparent hover:bg-accent/50"
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className={`kt-pin kt-pin-${tone} shrink-0`}>{r.inspection?.hygiene_grade ?? "?"}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-medium truncate">{r.display_name}</p>
                      <span className="text-xs text-muted-foreground flex items-center gap-0.5">
                        <Star className="h-3 w-3 fill-warning text-warning" /> {r.avg_rating || "—"}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                      <MapPin className="h-3 w-3" /> {r.street_address}
                    </p>
                    <p className="text-xs mt-1 flex items-center gap-1.5 flex-wrap">
                      <StatusBadge status={r.inspection?.status ?? "Unknown"} />
                      <span className="text-[10px] text-muted-foreground">{r.price_bucket}</span>
                      {r.cloud_kitchen && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-medium px-1.5 py-0.5 rounded border bg-primary/15 text-primary border-primary/30">
                          <Cloud className="h-2.5 w-2.5" /> Cloud Kitchen
                        </span>
                      )}
                    </p>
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

function StatCard({ label, value, tone }: { label: string; value: string; tone?: "success" | "danger" }) {
  const cls = tone === "success" ? "text-success" : tone === "danger" ? "text-danger" : "text-foreground";
  return (
    <div className="rounded-lg bg-muted/60 border border-border p-2.5">
      <div className={`text-xl font-bold tabular-nums ${cls}`}>{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
    </div>
  );
}

function Toggle({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-full border transition ${
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-transparent text-muted-foreground border-border hover:text-foreground hover:border-primary/50"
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
  const cls = map[status] ?? "bg-muted text-muted-foreground border-border";
  return <span className={`inline-block text-[10px] font-medium px-1.5 py-0.5 rounded border ${cls}`}>{status}</span>;
}
