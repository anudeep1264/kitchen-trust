import { useEffect, useRef, useState } from "react";
import type { Restaurant, City } from "@/lib/kitchen-data";
import { pinTone, isTransparencyGap } from "@/lib/kitchen-data";

export function MapView({
  restaurants,
  selectedId,
  onSelect,
  city,
}: {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  city: City | null;
}) {
  const [Comp, setComp] = useState<null | {
    MapContainer: any; TileLayer: any; Marker: any; Popup: any; L: any; Cluster: any; useMap: any;
  }>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      const rl = await import("react-leaflet");
      const L = (await import("leaflet")).default;
      const Cluster = (await import("react-leaflet-cluster")).default;
      if (!active) return;
      setComp({
        MapContainer: rl.MapContainer,
        TileLayer: rl.TileLayer,
        Marker: rl.Marker,
        Popup: rl.Popup,
        useMap: rl.useMap,
        L,
        Cluster,
      });
    })();
    return () => { active = false; };
  }, []);

  if (!Comp || !city) {
    return (
      <div className="h-full w-full flex items-center justify-center text-muted-foreground text-sm font-mono">
        LOADING MAP…
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Popup, L, Cluster, useMap } = Comp;

  const makeIcon = (tone: "pass" | "warn" | "fail", grade: string, active: boolean, gap: boolean) =>
    L.divIcon({
      className: "",
      html: `<div class="kt-pin kt-pin-${tone} ${gap ? "kt-pulse" : ""}" style="${
        active ? "transform:scale(1.3);outline:2px solid oklch(0.82 0.18 175);outline-offset:2px;" : ""
      }">${grade}</div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 14],
    });

  const clusterIcon = (cluster: any) =>
    L.divIcon({
      html: `<div class="kt-cluster">${cluster.getChildCount()}</div>`,
      className: "",
      iconSize: L.point(40, 40),
    });

  function FlyTo({ c }: { c: City }) {
    const map = useMap();
    useEffect(() => {
      map.flyTo([c.default_latitude, c.default_longitude], c.map_zoom_level, { duration: 1.2 });
    }, [c.id]);
    return null;
  }

  return (
    <MapContainer
      center={[city.default_latitude, city.default_longitude]}
      zoom={city.map_zoom_level}
      className="h-full w-full"
      zoomControl
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
      />
      <FlyTo c={city} />
      <Cluster chunkedLoading iconCreateFunction={clusterIcon} showCoverageOnHover={false}>
        {restaurants.map((r) => (
          <Marker
            key={r.id}
            position={[r.latitude, r.longitude]}
            icon={makeIcon(pinTone(r), r.inspection?.hygiene_grade ?? "?", selectedId === r.id, isTransparencyGap(r))}
            eventHandlers={{ click: () => onSelect(r.id) }}
          >
            <Popup>
              <div className="text-sm">
                <div className="font-semibold">{r.display_name}</div>
                <div className="text-xs opacity-70">{r.street_address}</div>
                <div className="mt-1 font-mono text-xs">
                  GRADE <b>{r.inspection?.hygiene_grade ?? "—"}</b> · {r.inspection?.status ?? "Unknown"}
                </div>
                {isTransparencyGap(r) && (
                  <div className="mt-1 text-[10px] font-bold text-red-600">⚠ CRITICAL TRANSPARENCY GAP</div>
                )}
              </div>
            </Popup>
          </Marker>
        ))}
      </Cluster>
    </MapContainer>
  );
}
