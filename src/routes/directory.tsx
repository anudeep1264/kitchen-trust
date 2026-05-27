import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Search, MapPin, Users, Crown, Globe2, Compass } from "lucide-react";
import {
  fetchCities,
  fetchAllRestaurants,
  computeCityStats,
  STATUS_RANK,
  parsePopulation,
  formatPop,
  type City,
  type Restaurant,
} from "@/lib/kitchen-data";

const directorySearchSchema = z.object({
  continent: fallback(z.string(), "All").default("All"),
  minPop: fallback(z.coerce.number().min(0).max(50), 0).default(0),
  query: fallback(z.string(), "").default(""),
});

export const Route = createFileRoute("/directory")({
  head: () => ({
    meta: [
      { title: "City Directory — KitchenTrust" },
      { name: "description", content: "Searchable, filterable directory of global King Cities by continent and metro population." },
    ],
  }),
  validateSearch: zodValidator(directorySearchSchema),
  component: DirectoryView,
});

function DirectoryView() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/directory" });

  const [cities, setCities] = useState<City[]>([]);
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);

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

  const minPopThreshold = search.minPop * 1_000_000;

  const filtered = useMemo(() => {
    const q = search.query.trim().toLowerCase();
    return cities.filter((c) => {
      if (search.continent !== "All" && c.continent !== search.continent) return false;
      if (parsePopulation(c.estimated_population) < minPopThreshold) return false;
      if (q) {
        const hay = `${c.city_name} ${c.country} ${c.continent ?? ""} ${c.core_status ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [cities, search.continent, minPopThreshold, search.query]);

  const maxPop = useMemo(
    () => Math.max(1, ...cities.map((c) => parsePopulation(c.estimated_population))),
    [cities]
  );

  const updateSearch = (patch: Partial<{ continent: string; minPop: number; query: string }>) => {
    navigate({ search: (prev: { continent: string; minPop: number; query: string }) => ({ ...prev, ...patch }) });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-hairline px-4 py-3 flex items-center justify-between bg-card/50 backdrop-blur sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground transition"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Map
          </Link>
          <span className="h-4 w-px bg-hairline" />
          <h1 className="text-sm font-semibold tracking-tight flex items-center gap-2">
            <Compass className="h-4 w-4 text-primary" />
            King City Directory
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/compare"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-muted-foreground hover:text-foreground transition"
          >
            <Crown className="h-3.5 w-3.5" /> Compare
          </Link>
          <span className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            {filtered.length} of {cities.length} cities
          </span>
        </div>
      </header>

      {/* Filters */}
      <div className="px-4 py-4 border-b border-hairline bg-muted/20">
        <div className="flex flex-col sm:flex-row gap-3 max-w-5xl">
          {/* Search */}
          <div className="relative flex-1">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              type="text"
              value={search.query}
              onChange={(e) => updateSearch({ query: e.target.value })}
              placeholder="Search city, country, status…"
              className="w-full bg-background border border-hairline rounded pl-8 pr-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring"
            />
          </div>

          {/* Continent filter */}
          <div className="flex items-center gap-2">
            <Globe2 className="h-3.5 w-3.5 text-muted-foreground" />
            <select
              value={search.continent}
              onChange={(e) => updateSearch({ continent: e.target.value })}
              className="bg-background border border-hairline rounded px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-ring"
            >
              {continents.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Min population */}
          <div className="flex items-center gap-3 min-w-[240px]">
            <Users className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <div className="flex-1">
              <div className="flex justify-between text-[10px] font-mono uppercase tracking-wider text-muted-foreground mb-1">
                <span>Min Metro Pop.</span>
                <span>{formatPop(minPopThreshold)}</span>
              </div>
              <input
                type="range"
                min={0}
                max={35}
                step={1}
                value={search.minPop}
                onChange={(e) => updateSearch({ minPop: Number(e.target.value) })}
                className="w-full accent-primary h-1.5 cursor-pointer"
              />
              <div className="flex justify-between text-[9px] font-mono text-muted-foreground mt-1">
                <span>0</span>
                <span>35M</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="grid place-items-center h-[60vh] text-sm font-mono text-muted-foreground">
          LOADING GLOBAL CITY INDEX…
        </div>
      ) : (
        <div className="p-4 max-w-6xl mx-auto">
          {filtered.length === 0 ? (
            <div className="grid place-items-center h-[40vh] text-sm text-muted-foreground">
              No cities match the current filters.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((city) => (
                <CityCard key={city.id} city={city} maxPop={maxPop} stat={statByCity.get(city.id) ?? null} />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CityCard({
  city,
  maxPop,
  stat,
}: {
  city: City;
  maxPop: number;
  stat: ReturnType<typeof computeCityStats>[number] | null;
}) {
  const pop = parsePopulation(city.estimated_population);
  const rank = STATUS_RANK[city.core_status ?? ""] ?? 1;

  const statusColor =
    rank >= 5
      ? "bg-primary/15 text-primary border-primary/40"
      : rank >= 4
      ? "bg-warning/15 text-warning border-warning/40"
      : rank >= 3
      ? "bg-success/15 text-success border-success/40"
      : "bg-muted text-muted-foreground border-hairline";

  return (
    <div className="border border-hairline rounded-lg bg-card overflow-hidden hover:border-primary/40 transition group">
      <div className="px-4 py-3 border-b border-hairline bg-muted/20 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold text-sm tracking-tight group-hover:text-primary transition">
            {city.city_name}
          </h3>
          <p className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground">
            {city.country} · {city.continent ?? "—"}
          </p>
        </div>
        <Link
          to="/"
          search={{ city: city.slug }}
          className="shrink-0 inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-primary hover:underline"
        >
          <MapPin className="h-3 w-3" /> Map
        </Link>
      </div>

      <div className="p-4 space-y-3">
        <span className={`inline-block text-[10px] font-mono uppercase tracking-wider border rounded px-1.5 py-0.5 ${statusColor}`}>
          {city.core_status ?? "—"}
        </span>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground flex items-center gap-1.5">
              <Users className="h-3 w-3" /> Metro Population
            </span>
            <span className="font-mono tabular-nums font-semibold">{pop ? formatPop(pop) : "—"}</span>
          </div>
          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
            <div
              className="h-full bg-primary rounded-full"
              style={{ width: `${(pop / maxPop) * 100}%` }}
            />
          </div>
        </div>

        {stat && (
          <div className="grid grid-cols-3 gap-2 pt-1">
            <MiniMetric label="Venues" value={String(stat.count)} />
            <MiniMetric
              label="Hygiene"
              value={`${stat.avg_hygiene}`}
              tone={
                stat.avg_hygiene >= 80 ? "success" : stat.avg_hygiene >= 65 ? "warning" : "danger"
              }
            />
            <MiniMetric label="Google" value={`${stat.avg_google}`} />
          </div>
        )}

        {city.economic_significance && (
          <p className="text-[11px] leading-snug text-muted-foreground italic pt-1">
            {city.economic_significance}
          </p>
        )}
      </div>
    </div>
  );
}

function MiniMetric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "success" | "warning" | "danger";
}) {
  const toneClass =
    tone === "success"
      ? "text-success"
      : tone === "warning"
      ? "text-warning"
      : tone === "danger"
      ? "text-danger"
      : "";
  return (
    <div className="border border-hairline rounded px-2 py-1.5 bg-background text-center">
      <div className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className={`font-semibold tabular-nums text-xs ${toneClass}`}>{value}</div>
    </div>
  );
}
