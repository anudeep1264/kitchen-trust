import { useEffect, useState } from "react";
import type { Restaurant } from "@/lib/kitchen-data";
import { pinTone } from "@/lib/kitchen-data";

export function MapView({
  restaurants,
  selectedId,
  onSelect,
}: {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  const [Comp, setComp] = useState<null | {
    MapContainer: any; TileLayer: any; Marker: any; Popup: any; L: any; Cluster: any;
  }>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const [{ MapContainer, TileLayer, Marker, Popup }, L, Cluster] = await Promise.all([
        import("react-leaflet"),
        import("leaflet").then((m) => m.default ?? m),
        import("react-leaflet-cluster").then((m) => m.default ?? m),
      ]);
      if (!active) return;
      setComp({ MapContainer, TileLayer, Marker, Popup, L, Cluster });
    })();
    return () => { active = false; };
  }, []);

  if (!Comp) {
    return (
      <div className="h-full w-full flex items-center justify-center text-muted-foreground text-sm">
        Loading map…
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Popup, L, Cluster } = Comp;

  const center: [number, number] = [12.9716, 77.6010];

  const makeIcon = (tone: "pass" | "warn" | "fail", grade: string, active: boolean) =>
    L.divIcon({
      className: "",
      html: `<div class="kt-pin kt-pin-${tone}" style="${active ? "transform:scale(1.25);box-shadow:0 0 0 4px oklch(0.78 0.16 175 / 50%);" : ""}">${grade}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

  const clusterIcon = (cluster: any) =>
    L.divIcon({
      html: `<div class="kt-cluster">${cluster.getChildCount()}</div>`,
      className: "",
      iconSize: L.point(40, 40),
    });

  return (
    <MapContainer center={center} zoom={12} className="h-full w-full" zoomControl={true}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      <Cluster chunkedLoading iconCreateFunction={clusterIcon} showCoverageOnHover={false}>
        {restaurants.map((r) => (
          <Marker
            key={r.id}
            position={[r.latitude, r.longitude]}
            icon={makeIcon(pinTone(r), r.inspection?.hygiene_grade ?? "?", selectedId === r.id)}
            eventHandlers={{ click: () => onSelect(r.id) }}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">{r.display_name}</div>
                <div className="text-xs opacity-70">{r.street_address}</div>
                <div className="mt-1">
                  Grade <b>{r.inspection?.hygiene_grade ?? "—"}</b> · {r.inspection?.status ?? "Unknown"}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </Cluster>
    </MapContainer>
  );
}
