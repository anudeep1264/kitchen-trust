import { Search, Globe2, ChevronDown } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import type { City } from "@/lib/kitchen-data";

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
  const ref = useRef<HTMLDivElement>(null);
  const active = cities.find((c) => c.id === activeCityId);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <header className="h-14 shrink-0 bg-card border-b border-hairline flex items-center px-4 gap-4 z-[1100]">
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-md bg-primary text-primary-foreground grid place-items-center font-bold font-mono">K</div>
        <div className="leading-tight">
          <div className="text-sm font-semibold tracking-tight">KitchenTrust</div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground font-mono">
            Hygiene × Delivery × Reviews
          </div>
        </div>
      </div>

      <div className="hidden md:block h-6 w-px bg-hairline" />

      {/* City switcher */}
      <div className="relative" ref={ref}>
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-hairline bg-background hover:border-primary/50 transition text-sm"
        >
          <Globe2 className="h-4 w-4 text-primary" />
          <span className="font-medium">{active?.city_name ?? "Select city"}</span>
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground font-mono">
            {active?.country}
          </span>
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </button>
        {open && (
          <div className="absolute top-full mt-1 left-0 min-w-[220px] rounded-md border border-hairline bg-popover shadow-2xl py-1 z-[1200]">
            {cities.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  onCityChange(c);
                  setOpen(false);
                }}
                className={`w-full text-left px-3 py-2 text-sm hover:bg-accent flex items-center justify-between gap-3 ${
                  c.id === activeCityId ? "text-primary" : ""
                }`}
              >
                <span>
                  <span className="font-medium">{c.city_name}</span>{" "}
                  <span className="text-[10px] uppercase font-mono text-muted-foreground">{c.country}</span>
                </span>
                <span className="text-[10px] font-mono text-muted-foreground">{c.slug.toUpperCase()}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Global search */}
      <div className="flex-1 max-w-xl ml-auto relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search restaurants, neighborhoods, FSSAI ID…"
          className="w-full bg-background rounded-md pl-9 pr-3 py-1.5 text-sm border border-hairline focus:outline-none focus:border-primary"
        />
      </div>

      <div className="hidden md:flex items-center gap-2 text-[11px] font-mono text-muted-foreground">
        <span className="px-2 py-1 rounded bg-background border border-hairline">
          {resultCount.toString().padStart(3, "0")} ENTITIES
        </span>
      </div>
    </header>
  );
}
