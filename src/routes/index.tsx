import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { fetchAllRestaurants, type Restaurant } from "@/lib/kitchen-data";
import { MapView } from "@/components/kitchen/MapView";
import { Sidebar, type Filters } from "@/components/kitchen/Sidebar";
import { DetailDrawer } from "@/components/kitchen/DetailDrawer";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KitchenTrust — Restaurant hygiene meets delivery apps" },
      { name: "description", content: "Compare restaurant kitchen inspection data against Swiggy, Zomato and UberEats ratings on a live map." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const [data, setData] = useState<Restaurant[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filters, setFilters] = useState<Filters>({
    query: "",
    onlyClean: false,
    activeViolations: false,
    highRated: false,
    cloudKitchen: false,
  });

  useEffect(() => {
    fetchAllRestaurants()
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return data.filter((r) => {
      if (q && !(`${r.display_name} ${r.street_address}`.toLowerCase().includes(q))) return false;
      if (filters.onlyClean && r.inspection?.status !== "Passed") return false;
      if (filters.activeViolations && !(r.inspection && r.inspection.violations.length > 0)) return false;
      if (filters.highRated && r.avg_rating < 4) return false;
      if (filters.cloudKitchen && !r.cloud_kitchen) return false;
      return true;
    });
  }, [data, filters]);

  const selected = data.find((r) => r.id === selectedId) ?? null;

  return (
    <div className="h-screen w-screen flex flex-col md:flex-row overflow-hidden bg-background">
      <main className="flex-1 relative min-h-[40vh]">
        {loading ? (
          <div className="h-full grid place-items-center text-muted-foreground text-sm">Loading restaurants…</div>
        ) : (
          <MapView restaurants={filtered} selectedId={selectedId} onSelect={setSelectedId} />
        )}
        <div className="absolute top-4 left-4 z-[500] bg-card/90 backdrop-blur border border-border rounded-lg px-3 py-2 text-xs flex items-center gap-3 shadow-lg">
          <Legend color="bg-success" label="Passed" />
          <Legend color="bg-warning" label="Notice" />
          <Legend color="bg-danger" label="Suspended / Sealed" />
        </div>
      </main>
      <Sidebar
        all={data}
        filtered={filtered}
        filters={filters}
        setFilters={setFilters}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
      <DetailDrawer restaurant={selected} onClose={() => setSelectedId(null)} />
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} /> {label}
    </span>
  );
}
