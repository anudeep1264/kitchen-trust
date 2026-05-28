import { Search, Globe2, ChevronDown, MapPin } from "lucide-react";
import { useState, useRef, useEffect, useMemo } from "react";
import type { City } from "@/lib/kitchen-data";
import { ApiStatusPill } from "./ApiStatusPill";


const CONTINENT_ORDER = ["Asia", "Europe", "North America", "South America", "Africa", "Oceania"];

export function TopBar({
  cities,
  activeCityId,
  onCityChange,
  query,
  onQueryChange,
  resultCount,
}: {
  cities: City[];
  activeCityId: number | null;
  onCityChange: (city: City) => void;
  query: string;
  onQueryChange: (q: string) => void;
  resultCount: number;
}) {
  const [open, setOpen] = useState(false);
  const [hubQuery, setHubQuery] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const active = cities.find((c) => c.id === activeCityId);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const grouped = useMemo(() => {
    const q = hubQuery.trim().toLowerCase();
    const filtered = cities.filter(
      (c) =>
        !q ||
        c.city_name.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q) ||
        (c.continent ?? "").toLowerCase().includes(q),
    );
    const map = new Map<string, City[]>();
    for (const c of filtered) {
      const k = c.continent ?? "Other";
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(c);
    }
    return CONTINENT_ORDER.filter((k) => map.has(k))
      .concat([...map.keys()].filter((k) => !CONTINENT_ORDER.includes(k)))
      .map((k) => [k, map.get(k)!.sort((a, b) => a.city_name.localeCompare(b.city_name))] as const);
  }, [cities, hubQuery]);

  return (
    <header className="h-14 shrink-0 bg-card border-b border-hairline flex items-center px-4 gap-4 z-[1100]">
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-md bg-gradient-to-br from-primary to-primary/60 text-primary-foreground grid place-items-center font-bold font-mono shadow-lg shadow-primary/30">K</div>
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight">KitchenTrust <span className="text-[9px] font-mono uppercase tracking-wider text-primary ml-1">Global</span></div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-mono">
            Hygiene × Reviews × Worldwide
          </div>
        </div>
      </div>

      <div className="hidden md:block h-6 w-px bg-hairline" />

      {/* Global Hub Selector */}
      <div className="relative" ref={ref}>
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-hairline bg-gradient-to-br from-background to-background/40 hover:border-primary/60 hover:shadow-md hover:shadow-primary/10 transition text-sm"
        >
          <Globe2 className="h-4 w-4 text-primary" />
          <span className="font-medium">{active?.city_name ?? "Select hub"}</span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono hidden sm:inline">
            {active?.country}
          </span>
          <ChevronDown className={`h-3.5 w-3.5 opacity-60 transition ${open ? "rotate-180" : ""}`} />
        </button>
        {open && (
          <div className="absolute top-full mt-1 left-0 w-[340px] max-h-[70vh] rounded-md border border-hairline bg-popover shadow-2xl z-[1200] flex flex-col overflow-hidden">
            <div className="px-3 py-2 border-b border-hairline bg-card/50">
              <div className="text-[10px] uppercase tracking-[0.2em] font-mono text-muted-foreground mb-1.5 flex items-center gap-1">
                <Globe2 className="h-3 w-3" /> Global Hub Network · {cities.length} cities
              </div>
              <div className="relative">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <input
                  autoFocus
                  value={hubQuery}
                  onChange={(e) => setHubQuery(e.target.value)}
                  placeholder="Search city, country, continent…"
                  className="w-full bg-background rounded pl-7 pr-2 py-1.5 text-xs border border-hairline focus:outline-none focus:border-primary"
                />
              </div>
            </div>
            <div className="overflow-y-auto flex-1 py-1">
              {grouped.map(([continent, list]) => (
                <div key={continent}>
                  <div className="px-3 pt-2 pb-1 text-[9px] uppercase tracking-[0.25em] font-mono text-primary/80 font-semibold">
                    {continent}
                  </div>
                  {list.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => {
                        onCityChange(c);
                        setOpen(false);
                        setHubQuery("");
                      }}
                      className={`w-full text-left px-3 py-2 text-sm hover:bg-accent flex items-start justify-between gap-3 ${
                        c.id === activeCityId ? "bg-primary/10 text-primary" : ""
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-medium truncate flex items-center gap-1.5">
                          {c.id === activeCityId && <MapPin className="h-3 w-3 shrink-0" />}
                          {c.city_name}
                          <span className="text-[10px] uppercase font-mono text-muted-foreground">{c.country}</span>
                        </div>
                        {c.core_status && (
                          <div className="text-[10px] text-muted-foreground truncate">
                            {c.core_status}
                            {c.estimated_population ? ` · ${c.estimated_population}` : ""}
                          </div>
                        )}
                      </div>
                      <span className="text-[9px] font-mono text-muted-foreground shrink-0 mt-0.5">{c.slug.toUpperCase()}</span>
                    </button>
                  ))}
                </div>
              ))}
              {grouped.length === 0 && (
                <div className="px-3 py-6 text-center text-xs text-muted-foreground">No cities match.</div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Global search */}
      <div className="flex-1 max-w-xl ml-auto relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search establishments, hotels, neighborhoods…"
          className="w-full bg-background rounded-md pl-9 pr-3 py-1.5 text-sm border border-hairline focus:outline-none focus:border-primary"
        />
      </div>

      <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
        <span className="px-2 py-1 rounded bg-background border border-hairline">
          {resultCount.toString().padStart(3, "0")} ENTITIES
        </span>
        <ApiStatusPill />
      </div>
    </header>
  );
}
