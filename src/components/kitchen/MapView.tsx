import { useEffect, useState } from "react";
import { ZoomIn } from "lucide-react";
import type { Restaurant, City, MapBounds } from "@/lib/kitchen-data";
import { pinTone, isTransparencyGap, MIN_BOUNDS_ZOOM } from "@/lib/kitchen-data";

export function MapView({
  restaurants,
  selectedId,
  onSelect,
  city,
  onBoundsChange,
  onSearchArea,
}: {
  restaurants: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  city: City | null;
  onBoundsChange?: (b: MapBounds, center: [number, number]) => void;
  onSearchArea?: () => void;
}) {
  const [Comp, setComp] = useState<null | {
    MapContainer: any; TileLayer: any; Marker: any; Popup: any; L: any; Cluster: any; useMap: any; useMapEvents: any;
  }>(null);
  const [zoom, setZoom] = useState<number>(city?.map_zoom_level ?? 12);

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
        useMapEvents: rl.useMapEvents,
        L,
        Cluster,
      });
    })();
    return () => { active = false; };
  }, []);

  const cityLat = Number(city?.default_latitude);
  const cityLng = Number(city?.default_longitude);
  const cityZoom = Number(city?.map_zoom_level);
  const cityValid = !!city && Number.isFinite(cityLat) && Number.isFinite(cityLng);

  if (!Comp || !cityValid) {
    return (
      <div className="h-full w-full flex items-center justify-center text-muted-foreground text-sm font-mono">
        LOADING MAP…
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Popup, L, Cluster, useMap, useMapEvents } = Comp;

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
      const lat = Number(c.default_latitude);
      const lng = Number(c.default_longitude);
      const zoom = Number(c.map_zoom_level);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      map.flyTo([lat, lng], Number.isFinite(zoom) ? zoom : 12, { duration: 1.2 });
    }, [c.id]);
    return null;
  }

  function BoundsTracker() {
    const map = useMap();
    useEffect(() => {
      // Emit initial bounds on mount
      const b = map.getBounds();
      const c = map.getCenter();
      setZoom(map.getZoom());
      onBoundsChange?.(
        { north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest(), zoom: map.getZoom() },
        [c.lat, c.lng],
      );
    }, []);
    useMapEvents({
      moveend: () => {
        const b = map.getBounds();
        const c = map.getCenter();
        setZoom(map.getZoom());
        onBoundsChange?.(
          { north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest(), zoom: map.getZoom() },
          [c.lat, c.lng],
        );
      },
      zoomend: () => setZoom(map.getZoom()),
    });
    return null;
  }

  const tooFarOut = zoom < MIN_BOUNDS_ZOOM;

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[cityLat, cityLng]}
        zoom={Number.isFinite(cityZoom) ? cityZoom : 12}
        className="h-full w-full"
        zoomControl
      >
        zoomControl
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        <FlyTo c={city} />
        <BoundsTracker />
        {!tooFarOut && (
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
        )}
      </MapContainer>

      {tooFarOut && (
        <div className="pointer-events-none absolute inset-0 z-[600] flex items-center justify-center">
          <div className="pointer-events-auto rounded-lg border border-hairline bg-card/95 backdrop-blur shadow-2xl px-5 py-4 flex items-center gap-3 max-w-sm">
            <ZoomIn className="h-5 w-5 text-primary shrink-0" />
            <div>
              <div className="text-sm font-semibold">Zoom in to see hotels in this area</div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-muted-foreground mt-0.5">
                Zoom {zoom.toFixed(0)} · need ≥ {MIN_BOUNDS_ZOOM}
              </div>
            </div>
          </div>
        </div>
      )}

      {onSearchArea && !tooFarOut && (
        <button
          onClick={onSearchArea}
          className="absolute z-[600] left-1/2 -translate-x-1/2 top-4 px-4 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-semibold shadow-xl hover:scale-105 transition flex items-center gap-1.5"
        >
          ⟳ Search this area
        </button>
      )}
    </div>
  );
}
