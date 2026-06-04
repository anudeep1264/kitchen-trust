import { createFileRoute, Link } from "@tanstack/react-router";
import { zodValidator, fallback } from "@tanstack/zod-adapter";
import { z } from "zod";
import { useEffect, useMemo, useState } from "react";
import { Scale, BookOpen, Map as MapIcon, List as ListIcon, X } from "lucide-react";
import {
  fetchAllRestaurants,
  fetchCities,
  isTransparencyGap,
  inBounds,
  MIN_BOUNDS_ZOOM,
  type Restaurant,
  type City,
  type SortKey,
  type MapBounds,
} from "@/lib/kitchen-data";
import { MapView } from "@/components/kitchen/MapView";
import { Sidebar, type Filters } from "@/components/kitchen/Sidebar";
import { DetailDrawer } from "@/components/kitchen/DetailDrawer";
import { TopBar } from "@/components/kitchen/TopBar";
import { GlobalCompareBar } from "@/components/kitchen/GlobalCompareBar";
import { Splash } from "@/components/kitchen/Splash";

const indexSearchSchema = z.object({
  city: fallback(z.string(), "").default(""),
});

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KitchenTrust — Global restaurant hygiene intelligence" },
      { name: "description", content: "Enterprise dashboard mapping restaurant hygiene inspections against Google Maps reviews and delivery-app ratings across global cities." },
    ],
  }),
  validateSearch: zodValidator(indexSearchSchema),
  component: Dashboard,
});

function Dashboard() {
  const { city } = Route.useSearch();
  const [data, setData] = useState<Restaurant[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [activeCityId, setActiveCityId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({
    query: "",
    onlyClean: false,
    activeViolations: false,
    highRated: false,
    cloudKitchen: false,
    transparencyGap: false,
  });
  const [sortKey, setSortKey] = useState<SortKey>("rating");
  const [mobileMapOpen, setMobileMapOpen] = useState(false);
  const [splashDismissed, setSplashDismissed] = useState(false);

  // Live map state
  const [liveBounds, setLiveBounds] = useState<MapBounds | null>(null);
  const [liveCenter, setLiveCenter] = useState<[number, number] | null>(null);
  // Committed bounds drive the list filter — "Search this area" promotes liveBounds → committedBounds
  const [committedBounds, setCommittedBounds] = useState<MapBounds | null>(null);

  useEffect(() => {
    Promise.all([fetchAllRestaurants(), fetchCities()])
      .then(([d, c]) => {
        setData(d);
        setCities(c);
        if (city) {
          const matched = c.find((x) => x.slug === city);
          if (matched) setActiveCityId(matched.id);
          else if (c.length) setActiveCityId(c[0].id);
        } else if (c.length) {
          setActiveCityId(c[0].id);
        }
      })
      .finally(() => setLoading(false));
  }, [city]);

  const activeCity = cities.find((c) => c.id === activeCityId) ?? null;

  // Reset bounds when switching cities
  useEffect(() => {
    setCommittedBounds(null);
    setLiveBounds(null);
  }, [activeCityId]);

  const cityData = useMemo(
    () => (activeCityId == null ? data : data.filter((r) => r.city_id === activeCityId)),
    [data, activeCityId]
  );

  // Bounds-aware subset (Dynamic Viewport Fetching). When zoomed too far out
  // we skip bbox filtering — the map overlay tells the user to zoom in.
  const boundsActive =
    !!committedBounds && committedBounds.zoom >= MIN_BOUNDS_ZOOM;

  const viewportData = useMemo(() => {
    if (!boundsActive || !committedBounds) return cityData;
    return cityData.filter((r) => inBounds(r, committedBounds));
  }, [cityData, boundsActive, committedBounds]);

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return viewportData.filter((r) => {
      if (q && !(`${r.display_name} ${r.street_address} ${r.fssai_license_number}`.toLowerCase().includes(q))) return false;
      if (filters.onlyClean && r.inspection?.status !== "Passed") return false;
      if (filters.activeViolations && !(r.inspection && r.inspection.violations.length > 0)) return false;
      if (filters.highRated && (r.overall_google_rating ?? r.avg_rating) < 4) return false;
      if (filters.cloudKitchen && !r.cloud_kitchen) return false;
      if (filters.transparencyGap && !isTransparencyGap(r)) return false;
      return true;
    });
  }, [viewportData, filters]);

  const selected = data.find((r) => r.id === selectedId) ?? null;

  // Detect when committed bounds drift from live bounds → show "Search this area" CTA
  const driftPending =
    !!liveBounds &&
    liveBounds.zoom >= MIN_BOUNDS_ZOOM &&
    (!committedBounds ||
      Math.abs(committedBounds.north - liveBounds.north) > 0.005 ||
      Math.abs(committedBounds.south - liveBounds.south) > 0.005 ||
      Math.abs(committedBounds.east - liveBounds.east) > 0.005 ||
      Math.abs(committedBounds.west - liveBounds.west) > 0.005);

  return (
    <>
      {!splashDismissed && (
        <Splash ready={!loading} onEnter={() => setSplashDismissed(true)} />
      )}
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-background animate-fade-in">
      <TopBar
        cities={cities}
        activeCityId={activeCityId}
        onCityChange={(c) => { setActiveCityId(c.id); setSelectedId(null); }}
        query={filters.query}
        onQueryChange={(q) => setFilters({ ...filters, query: q })}
        resultCount={filtered.length}
      />
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Map — desktop inline, mobile full-screen overlay via FAB */}
        <main
          className={`relative flex-1 min-h-[40vh] ${
            mobileMapOpen
              ? "fixed inset-0 top-14 z-[1200] bg-background"
              : "hidden md:block"
          }`}
        >
          {loading ? (
            <div className="h-full grid place-items-center text-muted-foreground text-sm font-mono">LOADING GLOBAL DATA SET…</div>
          ) : (
            <>
              <MapView
                restaurants={filtered}
                selectedId={selectedId}
                onSelect={setSelectedId}
                city={activeCity}
                onBoundsChange={(b, c) => { setLiveBounds(b); setLiveCenter(c); }}
                onSearchArea={driftPending ? () => liveBounds && setCommittedBounds(liveBounds) : undefined}
              />
              <GlobalCompareBar
                cities={cities}
                restaurants={data}
                activeCityId={activeCityId}
                onCityChange={(c) => { setActiveCityId(c.id); setSelectedId(null); }}
              />
            </>
          )}
          <div className="absolute top-4 left-4 z-[500] bg-card/80 backdrop-blur-md border border-hairline/60 rounded-lg px-3 py-2 text-[10px] flex items-center gap-3 shadow-2xl font-mono uppercase tracking-wider">
            <Legend color="bg-success" label="Passed" />
            <Legend color="bg-warning" label="Notice" />
            <Legend color="bg-danger" label="Closed" />
            <span className="h-3 w-px bg-hairline" />
            <Link to="/directory" className="inline-flex items-center gap-1 text-primary hover:underline">
              <BookOpen className="h-3 w-3" /> Directory
            </Link>
            <Link to="/compare" className="inline-flex items-center gap-1 text-primary hover:underline">
              <Scale className="h-3 w-3" /> Compare
            </Link>
          </div>
        </main>

        <Sidebar
          all={cityData}
          filtered={filtered}
          filters={filters}
          setFilters={setFilters}
          selectedId={selectedId}
          onSelect={setSelectedId}
          cityName={activeCity ? `${activeCity.city_name}, ${activeCity.country}` : "Loading…"}
          sortKey={sortKey}
          onSortChange={setSortKey}
          mapCenter={liveCenter}
          boundsActive={boundsActive}
        />
        <DetailDrawer restaurant={selected} onClose={() => setSelectedId(null)} />
      </div>

      {/* Mobile floating action button — toggle map / list */}
      <button
        onClick={() => setMobileMapOpen((v) => !v)}
        className="md:hidden fixed bottom-5 left-1/2 -translate-x-1/2 z-[1300] inline-flex items-center gap-2 px-5 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium shadow-2xl shadow-primary/30 ring-1 ring-primary/40 backdrop-blur active:scale-95 transition"
        aria-label={mobileMapOpen ? "View list" : "View map"}
      >
        {mobileMapOpen ? (
          <><ListIcon className="h-4 w-4" /> View List</>
        ) : (
          <><MapIcon className="h-4 w-4" /> View Map</>
        )}
      </button>

      {mobileMapOpen && (
        <button
          onClick={() => setMobileMapOpen(false)}
          className="md:hidden fixed top-16 right-4 z-[1301] h-9 w-9 grid place-items-center rounded-full bg-card/90 backdrop-blur border border-hairline shadow-lg"
          aria-label="Close map"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
    </>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2 w-2 rounded-full ${color}`} /> {label}
    </span>
  );
}
