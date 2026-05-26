import { useMemo } from "react";
import { Globe2, TrendingUp, TrendingDown, Minus } from "lucide-react";
import { computeCityStats, type City, type Restaurant } from "@/lib/kitchen-data";

export function GlobalCompareBar({
  cities,
  restaurants,
  activeCityId,
  onCityChange,
}: {
  cities: City[];
  restaurants: Restaurant[];
  activeCityId: number | null;
  onCityChange: (c: City) => void;
}) {
  const stats = useMemo(() => computeCityStats(cities, restaurants), [cities, restaurants]);
  const globalAvg = useMemo(() => {
    if (!stats.length) return 0;
    return Math.round(stats.reduce((s, x) => s + x.avg_hygiene, 0) / stats.length);
  }, [stats]);
  const active = stats.find((s) => s.city.id === activeCityId);

  if (!stats.length) return null;

  return (
    <div className="absolute bottom-4 left-4 right-4 md:right-auto md:max-w-[640px] z-[500] bg-card/95 backdrop-blur border border-hairline rounded-lg shadow-2xl overflow-hidden">
      <div className="px-3 py-2 border-b border-hairline flex items-center justify-between bg-gradient-to-r from-primary/10 to-transparent">
        <div className="flex items-center gap-2">
          <Globe2 className="h-3.5 w-3.5 text-primary" />
          <span className="text-[10px] uppercase tracking-[0.2em] font-mono font-semibold">Global Compliance Index</span>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-mono">
          <span className="text-muted-foreground">WORLD AVG</span>
          <span className="text-foreground font-bold tabular-nums">{globalAvg}</span>
          {active && (
            <>
              <span className="text-muted-foreground">·</span>
              <span className="text-muted-foreground">{active.city.city_name.toUpperCase()}</span>
              <DeltaPill value={active.avg_hygiene - globalAvg} />
            </>
          )}
        </div>
      </div>
      <div className="flex gap-1.5 overflow-x-auto px-2 py-2 scrollbar-thin">
        {stats
          .sort((a, b) => b.avg_hygiene - a.avg_hygiene)
          .map((s) => {
            const isActive = s.city.id === activeCityId;
            const tone =
              s.avg_hygiene >= 80 ? "success" : s.avg_hygiene >= 65 ? "warning" : "danger";
            const toneCls =
              tone === "success"
                ? "text-success border-success/40"
                : tone === "warning"
                ? "text-warning border-warning/40"
                : "text-danger border-danger/40";
            return (
              <button
                key={s.city.id}
                onClick={() => onCityChange(s.city)}
                className={`shrink-0 rounded border px-2 py-1.5 text-left transition min-w-[100px] ${
                  isActive
                    ? "bg-primary/15 border-primary"
                    : "bg-background hover:border-primary/50"
                }`}
                title={`${s.city.city_name} — ${s.count} venues · ${s.gaps} gaps · ${s.closed} closed`}
              >
                <div className="text-[9px] uppercase tracking-wider font-mono text-muted-foreground truncate">
                  {s.city.slug.toUpperCase()} · {s.city.country.slice(0, 3).toUpperCase()}
                </div>
                <div className="text-xs font-semibold truncate">{s.city.city_name}</div>
                <div className="flex items-center justify-between mt-0.5">
                  <span className={`text-sm font-bold font-mono tabular-nums ${toneCls.split(" ")[0]}`}>
                    {s.avg_hygiene}
                  </span>
                  <span className="text-[9px] font-mono text-muted-foreground">★{s.avg_google}</span>
                </div>
                <div className="h-1 mt-1 rounded-full bg-muted overflow-hidden">
                  <div
                    className={`h-full ${tone === "success" ? "bg-success" : tone === "warning" ? "bg-warning" : "bg-danger"}`}
                    style={{ width: `${s.avg_hygiene}%` }}
                  />
                </div>
              </button>
            );
          })}
      </div>
    </div>
  );
}

function DeltaPill({ value }: { value: number }) {
  const Icon = value > 1 ? TrendingUp : value < -1 ? TrendingDown : Minus;
  const cls = value > 1 ? "text-success" : value < -1 ? "text-danger" : "text-muted-foreground";
  return (
    <span className={`inline-flex items-center gap-0.5 ${cls}`}>
      <Icon className="h-3 w-3" />
      <span className="tabular-nums">{value > 0 ? "+" : ""}{value}</span>
    </span>
  );
}
