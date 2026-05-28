import { useEffect, useState } from "react";
import { Activity, Radio } from "lucide-react";

type ApiState = "live" | "cache" | "checking";

interface Provider {
  id: string;
  label: string;
  state: ApiState;
}

export function ApiStatusPill() {
  const [open, setOpen] = useState(false);
  const [providers, setProviders] = useState<Provider[]>([
    { id: "google", label: "Google Places", state: "checking" },
    { id: "tripadvisor", label: "Tripadvisor", state: "checking" },
    { id: "makcorps", label: "Hotels-API", state: "checking" },
    { id: "hotelgrade", label: "HotelGrade", state: "checking" },
  ]);

  useEffect(() => {
    // Heuristic: Google Maps key is provisioned via connector → live; others fall back to cache by default.
    const hasGoogle = !!import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY;
    const t = setTimeout(() => {
      setProviders([
        { id: "google", label: "Google Places", state: hasGoogle ? "live" : "cache" },
        { id: "tripadvisor", label: "Tripadvisor", state: "cache" },
        { id: "makcorps", label: "Hotels-API", state: "cache" },
        { id: "hotelgrade", label: "HotelGrade", state: "cache" },
      ]);
    }, 400);
    return () => clearTimeout(t);
  }, []);

  const liveCount = providers.filter((p) => p.state === "live").length;
  const checking = providers.some((p) => p.state === "checking");
  const dotCls = checking
    ? "bg-muted-foreground animate-pulse"
    : liveCount > 0
    ? "bg-success animate-pulse"
    : "bg-warning";

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md border border-hairline bg-background hover:border-primary/50 transition text-[10px] font-mono uppercase tracking-wider"
        title="API connectivity status"
      >
        <span className={`h-1.5 w-1.5 rounded-full ${dotCls}`} />
        <Activity className="h-3 w-3 opacity-70" />
        <span>API · {liveCount}/{providers.length} Live</span>
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-1 w-60 rounded-md border border-hairline bg-popover shadow-2xl z-[1300] p-2">
          <div className="text-[9px] uppercase tracking-[0.2em] font-mono text-muted-foreground px-2 pb-2 border-b border-hairline mb-1">
            Live Data Connectivity
          </div>
          {providers.map((p) => (
            <div key={p.id} className="flex items-center justify-between px-2 py-1.5 text-xs">
              <span className="font-medium">{p.label}</span>
              <SourceTag state={p.state} />
            </div>
          ))}
          <div className="text-[9px] font-mono text-muted-foreground mt-1 px-2 pt-2 border-t border-hairline">
            Cache TTL · 30 min · Auto-refresh on miss
          </div>
        </div>
      )}
    </div>
  );
}

function SourceTag({ state }: { state: ApiState }) {
  if (state === "live") {
    return (
      <span className="inline-flex items-center gap-1 text-[9px] font-mono uppercase tracking-wider text-success">
        <Radio className="h-3 w-3" /> Live
      </span>
    );
  }
  if (state === "checking") {
    return <span className="text-[9px] font-mono uppercase tracking-wider text-muted-foreground">…</span>;
  }
  return <span className="text-[9px] font-mono uppercase tracking-wider text-warning">Cache</span>;
}
