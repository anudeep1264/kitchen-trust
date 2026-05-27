import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, ArrowUpDown, Users, Crown, Globe2 } from "lucide-react";
import { fetchCities, fetchAllRestaurants, computeCityStats, type City, type Restaurant } from "@/lib/kitchen-data";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "City Comparison — KitchenTrust" },
      { name: "description", content: "Rank global King Cities side-by-side by metro population, core status, and hygiene compliance." },
    ],
  }),
  component: CompareView,
});

type SortKey = "population" | "core_status" | "hygiene" | "name";
type SortDir = "asc" | "desc";

const STATUS_RANK: Record<string, number> = {
  "Global Financial Capital": 5,
  "Hyper-Populated Megacity": 4,
  "National Administrative Hub": 3,
  "Regional Hub": 2,
};

function parsePopulation(p: string | null): number {
  if (!p) return 0;
  const m = p.match(/([\d.]+)\s*(M|million|K|thousand)?/i);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  const unit = (m[2] ?? "M").toLowerCase();
  if (unit.startsWith("k")) return n * 1_000;
  return n * 1_000_000;
}

function formatPop(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}K`;
  return `${n}`;
}

function CompareView() {
  const [cities, setCities] = useState<City[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("population");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const [continent, setContinent] = useState<string>("All");
  const [picked, setPicked] = useState<Set<number>>(new Set());

  useEffect(() => {
    Promise.all([fetchCities(), fetchAllRestaurants()])
      .then(([c, r]) => {
        setCities(c);
        setRestaurants(r);
      })
      .finally(() => setLoading(false));
  }, []);

  const stats = useMemo(() => computeCityStats(cities, restaurants), [cities, restaurants]);
  const statByCity = useMemo(() => new Map(stats.map((s) => [s.city.id, s])), [stats]);

  const continents = useMemo(() => {
    const set = new Set<string>();
    cities.forEach((c) => c.continent && set.add(c.continent));
    return ["All", ...Array.from(set).sort()];
  }, [cities]);

  const rows = useMemo(() => {
    const filtered = cities.filter((c) => continent === "All" || c.continent === continent);
    const sorted = [...filtered].sort((a, b) => {
      let av: number | string = 0;
      let bv: number | string = 0;
      if (sortKey === "population") {
        av = parsePopulation(a.estimated_population);
        bv = parsePopulation(b.estimated_population);
      } else if (sortKey === "core_status") {
        av = STATUS_RANK[a.core_status ?? ""] ?? 1;
        bv = STATUS_RANK[b.core_status ?? ""] ?? 1;
      } else if (sortKey === "hygiene") {
        av = statByCity.get(a.id)?.avg_hygiene ?? -1;
        bv = statByCity.get(b.id)?.avg_hygiene ?? -1;
      } else {
        av = a.city_name;
        bv = b.city_name;
      }
      const cmp = typeof av === "number" ? (av as number) - (bv as number) : String(av).localeCompare(String(bv));
      return sortDir === "asc" ? cmp : -cmp;
    });
    return sorted;
  }, [cities, continent, sortKey, sortDir, statByCity]);

  const maxPop = useMemo(
    () => Math.max(1, ...cities.map((c) => parsePopulation(c.estimated_population))),
    [cities]
  );

  const togglePick = (id: number) => {
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < 4) next.add(id);
      return next;
    });
  };

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else {
      setSortKey(k);
      setSortDir(k === "name" ? "asc" : "desc");
    }
  };

  const pickedCities = rows.filter((c) => picked.has(c.id));

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-hairline px-4 py-3 flex items-center justify-between bg-card/50 backdrop-blur sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground transition">
            <ArrowLeft className="h-3.5 w-3.5" /> Map
          </Link>
          <span className="h-4 w-px bg-hairline" />
          <h1 className="text-sm font-semibold tracking-tight flex items-center gap-2">
            <Globe2 className="h-4 w-4 text-primary" />
            King City Comparison Engine
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={continent}
            onChange={(e) => setContinent(e.target.value)}
            className="text-xs bg-background border border-hairline rounded px-2 py-1 font-mono"
          >
            {continents.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            {rows.length} cities · {picked.size}/4 picked
          </span>
        </div>
      </header>

      {loading ? (
        <div className="grid place-items-center h-[60vh] text-sm font-mono text-muted-foreground">
          LOADING GLOBAL CITY INDEX…
        </div>
      ) : (
        <div className="p-4 grid gap-4 lg:grid-cols-[1fr_400px]">
          {/* Ranking table */}
          <section className="border border-hairline rounded-lg overflow-hidden bg-card">
            <div className="px-3 py-2 border-b border-hairline bg-muted/30 text-[10px] font-mono uppercase tracking-[0.2em] flex items-center gap-2">
              <ArrowUpDown className="h-3 w-3" />
              Ranking · sorted by {sortKey} ({sortDir})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/20 text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="px-2 py-2 w-8">#</th>
                    <th className="px-2 py-2 w-8"></th>
                    <Th label="City" onClick={() => toggleSort("name")} active={sortKey === "name"} dir={sortDir} />
                    <th className="px-2 py-2 text-left">Continent</th>
                    <Th label="Core Status" onClick={() => toggleSort("core_status")} active={sortKey === "core_status"} dir={sortDir} />
                    <Th label="Metro Pop." onClick={() => toggleSort("population")} active={sortKey === "population"} dir={sortDir} align="right" />
                    <Th label="Hygiene" onClick={() => toggleSort("hygiene")} active={sortKey === "hygiene"} dir={sortDir} align="right" />
                  </tr>
                </thead>
                <tbody>
                  {rows.map((c, i) => {
                    const pop = parsePopulation(c.estimated_population);
                    const st = statByCity.get(c.id);
                    const isPicked = picked.has(c.id);
                    return (
                      <tr
                        key={c.id}
                        className={`border-t border-hairline hover:bg-muted/30 transition cursor-pointer ${
                          isPicked ? "bg-primary/10" : ""
                        }`}
                        onClick={() => togglePick(c.id)}
                      >
                        <td className="px-2 py-2 font-mono text-[10px] text-muted-foreground tabular-nums">{i + 1}</td>
                        <td className="px-2 py-2">
                          <input
                            type="checkbox"
                            checked={isPicked}
                            onChange={() => togglePick(c.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="accent-primary"
                          />
                        </td>
                        <td className="px-2 py-2">
                          <div className="font-semibold">{c.city_name}</div>
                          <div className="text-[10px] font-mono text-muted-foreground">{c.country}</div>
                        </td>
                        <td className="px-2 py-2 text-[10px] font-mono text-muted-foreground">{c.continent ?? "—"}</td>
                        <td className="px-2 py-2">
                          <StatusBadge status={c.core_status} />
                        </td>
                        <td className="px-2 py-2 text-right">
                          <div className="font-mono tabular-nums font-semibold">{pop ? formatPop(pop) : "—"}</div>
                          <div className="h-1 mt-1 rounded-full bg-muted overflow-hidden w-24 ml-auto">
                            <div className="h-full bg-primary" style={{ width: `${(pop / maxPop) * 100}%` }} />
                          </div>
                        </td>
                        <td className="px-2 py-2 text-right font-mono tabular-nums">
                          {st ? (
                            <span className={st.avg_hygiene >= 80 ? "text-success" : st.avg_hygiene >= 65 ? "text-warning" : "text-danger"}>
                              {st.avg_hygiene}
                            </span>
                          ) : (
                            <span className="text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Side-by-side compare panel */}
          <aside className="border border-hairline rounded-lg bg-card overflow-hidden h-fit lg:sticky lg:top-[72px]">
            <div className="px-3 py-2 border-b border-hairline bg-muted/30 text-[10px] font-mono uppercase tracking-[0.2em] flex items-center gap-2">
              <Crown className="h-3 w-3 text-primary" />
              Side-by-Side ({pickedCities.length}/4)
            </div>
            {pickedCities.length === 0 ? (
              <div className="p-6 text-center text-xs text-muted-foreground">
                Tick up to 4 cities from the ranking to compare them head-to-head.
              </div>
            ) : (
              <div className="divide-y divide-hairline">
                {pickedCities.map((c) => {
                  const pop = parsePopulation(c.estimated_population);
                  const st = statByCity.get(c.id);
                  return (
                    <div key={c.id} className="p-3 space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="font-semibold text-sm">{c.city_name}</div>
                          <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
                            {c.country} · {c.continent}
                          </div>
                        </div>
                        <button
                          onClick={() => togglePick(c.id)}
                          className="text-[10px] text-muted-foreground hover:text-danger font-mono"
                        >
                          ✕
                        </button>
                      </div>
                      <StatusBadge status={c.core_status} />
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <Metric icon={<Users className="h-3 w-3" />} label="Metro Pop." value={pop ? formatPop(pop) : "—"} />
                        <Metric icon={<span className="text-success">●</span>} label="Hygiene" value={st ? `${st.avg_hygiene}` : "—"} />
                      </div>
                      {c.economic_significance && (
                        <p className="text-[11px] leading-snug text-muted-foreground italic">
                          {c.economic_significance}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

function Th({
  label,
  onClick,
  active,
  dir,
  align = "left",
}: {
  label: string;
  onClick: () => void;
  active: boolean;
  dir: SortDir;
  align?: "left" | "right";
}) {
  return (
    <th className={`px-2 py-2 ${align === "right" ? "text-right" : "text-left"}`}>
      <button
        onClick={onClick}
        className={`inline-flex items-center gap-1 hover:text-foreground transition ${active ? "text-primary" : ""}`}
      >
        {label}
        {active && <span className="text-[8px]">{dir === "asc" ? "▲" : "▼"}</span>}
      </button>
    </th>
  );
}

function StatusBadge({ status }: { status: string | null }) {
  if (!status) return <span className="text-[10px] text-muted-foreground">—</span>;
  const rank = STATUS_RANK[status] ?? 1;
  const cls =
    rank >= 5
      ? "bg-primary/15 text-primary border-primary/40"
      : rank >= 4
      ? "bg-warning/15 text-warning border-warning/40"
      : rank >= 3
      ? "bg-success/15 text-success border-success/40"
      : "bg-muted text-muted-foreground border-hairline";
  return (
    <span className={`inline-block text-[10px] font-mono uppercase tracking-wider border rounded px-1.5 py-0.5 ${cls}`}>
      {status}
    </span>
  );
}

function Metric({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="border border-hairline rounded px-2 py-1.5 bg-background">
      <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground flex items-center gap-1">
        {icon} {label}
      </div>
      <div className="font-semibold tabular-nums">{value}</div>
    </div>
  );
}
