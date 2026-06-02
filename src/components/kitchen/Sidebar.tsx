import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react";
import { ShieldCheck, AlertTriangle, Star, MapPin, Cloud, Zap, ArrowUpDown } from "lucide-react";
import type { Restaurant, SortKey } from "@/lib/kitchen-data";
import { pinTone, isTransparencyGap, sortRestaurants } from "@/lib/kitchen-data";
import { Sparkline } from "./Sparkline";
import { Skeleton } from "@/components/ui/skeleton";

export interface Filters {
  query: string;
  onlyClean: boolean;
  activeViolations: boolean;
  highRated: boolean;
  cloudKitchen: boolean;
  transparencyGap: boolean;
}

const PAGE_SIZE = 20;
const ROW_HEIGHT = 104;
const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "rating", label: "Highest Rating (Google Maps)" },
  { value: "risk", label: "Lowest Hygiene Score (Risk Alert)" },
  { value: "distance", label: "Closest to Map Center" },
];

type RowProps = {
  items: Restaurant[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function SkeletonRow({ style }: { style: React.CSSProperties }) {
  return (
    <div style={style} className="px-3">
      <div
        className="w-full rounded-xl p-3.5 border border-white/5 bg-card/30 backdrop-blur-md flex items-start gap-3"
        style={{ height: ROW_HEIGHT - 8 }}
      >
        <Skeleton className="h-9 w-9 rounded-full shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-3.5 w-1/2" />
            <Skeleton className="h-3 w-8" />
          </div>
          <Skeleton className="h-2.5 w-3/4" />
          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex gap-1.5">
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-3 w-8" />
            </div>
            <Skeleton className="h-3 w-14" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ index, style, items, selectedId, onSelect }: RowProps & { index: number; style: React.CSSProperties }) {
  const r = items[index];
  if (!r) {
    return <SkeletonRow style={style} />;
  }

  const tone = pinTone(r);
  const active = selectedId === r.id;
  const gap = isTransparencyGap(r);
  const sparkTone = tone === "fail" ? "danger" : tone === "warn" ? "warning" : "success";
  return (
    <div style={style} className="px-3">
      <button
        onClick={() => onSelect(r.id)}
        className={`group w-full text-left rounded-xl p-3.5 transition-all duration-200 border backdrop-blur-md ${
          active
            ? "bg-primary/10 border-primary/60 shadow-lg shadow-primary/10"
            : "bg-card/40 border-white/5 hover:bg-card/70 hover:border-primary/30 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-black/20"
        } ${gap ? "kt-pulse" : ""}`}
        style={{ height: ROW_HEIGHT - 8 }}
      >
        <div className="flex items-start gap-3">
          <span className={`kt-pin kt-pin-${tone} shrink-0`}>{r.inspection?.hygiene_grade ?? "?"}</span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="font-semibold truncate text-sm tracking-tight text-foreground">{r.display_name}</p>
              <span className="text-[11px] text-slate-400 flex items-center gap-0.5 font-mono tabular-nums">
                <Star className="h-3 w-3 fill-warning text-warning" /> {r.overall_google_rating?.toFixed(1) ?? r.avg_rating ?? "—"}
              </span>
            </div>
            <p className="text-[11px] font-mono text-slate-400 truncate flex items-center gap-1 mt-0.5">
              <MapPin className="h-3 w-3" /> {r.street_address}
            </p>
            <div className="mt-2 flex items-end justify-between gap-2">
              <div className="flex items-center gap-1.5 flex-wrap">
                <StatusBadge status={r.inspection?.status ?? "Unknown"} />
                <span className="text-[10px] font-mono text-slate-400">{r.price_bucket}</span>
                {r.cloud_kitchen && (
                  <span className="inline-flex items-center gap-0.5 text-[9px] font-medium px-1 py-0.5 rounded border bg-primary/10 text-primary border-primary/30 font-mono uppercase">
                    <Cloud className="h-2.5 w-2.5" /> Cloud
                  </span>
                )}
                {gap && (
                  <span className="text-[9px] font-bold text-danger font-mono uppercase tracking-wider">⚠ Gap</span>
                )}
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                  {r.inspection?.score_percentage ?? "—"}
                </span>
                <Sparkline values={r.history.map((h) => h.score_percentage)} tone={sparkTone} width={56} height={18} />
              </div>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

export function Sidebar({
  all,
  filtered,
  filters,
  setFilters,
  selectedId,
  onSelect,
  cityName,
  sortKey,
  onSortChange,
  mapCenter,
  boundsActive,
}: {
  all: Restaurant[];
  filtered: Restaurant[];
  filters: Filters;
  setFilters: (f: Filters) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  cityName: string;
  sortKey: SortKey;
  onSortChange: (k: SortKey) => void;
  mapCenter: [number, number] | null;
  boundsActive: boolean;
}) {
  const stats = useMemo(() => {
    const total = all.length;
    const clean = all.filter((r) => r.inspection?.status === "Passed").length;
    const closed = all.filter((r) => r.inspection?.status === "Sealed" || r.inspection?.status === "Suspended").length;
    const cloud = all.filter((r) => r.cloud_kitchen).length;
    const gap = all.filter((r) => isTransparencyGap(r)).length;
    return { total, clean, closed, cloud, gap, cleanPct: total ? Math.round((clean / total) * 100) : 0 };
  }, [all]);

  const sorted = useMemo(
    () => sortRestaurants(filtered, sortKey, mapCenter),
    [filtered, sortKey, mapCenter],
  );

  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isPending, startTransition] = useTransition();
  const [sortOpen, setSortOpen] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const activeSortLabel = SORT_OPTIONS.find((option) => option.value === sortKey)?.label ?? SORT_OPTIONS[0].label;

  // Reset pagination + show skeletons briefly when the dataset shape changes
  useEffect(() => {
    startTransition(() => {
      setVisibleCount(PAGE_SIZE);
      setScrollTop(0);
      if (listWrapRef.current) listWrapRef.current.scrollTop = 0;
    });
  }, [filtered.length, sortKey, boundsActive]);

  const rows = sorted.slice(0, Math.min(visibleCount, sorted.length));
  const hasMore = visibleCount < sorted.length;
  const sentinelCount = hasMore ? Math.min(3, sorted.length - rows.length) : 0;
  const rowItems = useMemo(
    () =>
      sentinelCount > 0
        ? [...rows, ...Array.from({ length: sentinelCount }, () => undefined as unknown as Restaurant)]
        : rows,
    [rows, sentinelCount],
  );
  const loadMore = useCallback(() => {
    if (hasMore) setVisibleCount((v) => Math.min(v + PAGE_SIZE, sorted.length));
  }, [hasMore, sorted.length]);


  // Measure list container so react-window has a height
  const listWrapRef = useRef<HTMLDivElement>(null);
  const [listH, setListH] = useState(600);
  useEffect(() => {
    if (!listWrapRef.current) return;
    const ro = new ResizeObserver(([e]) => {
      const nextHeight = Math.max(1, Math.floor(e.contentRect.height));
      setListH((height) => (height === nextHeight ? height : nextHeight));
    });
    ro.observe(listWrapRef.current);
    return () => ro.disconnect();
  }, []);

  const virtualStart = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - 4);
  const virtualEnd = Math.min(rowItems.length, virtualStart + Math.ceil(listH / ROW_HEIGHT) + 8);
  const virtualRows = rowItems.slice(virtualStart, virtualEnd);

  return (
    <aside className="flex flex-col h-full bg-card border-l border-hairline w-full md:w-[440px] shrink-0 pb-20 md:pb-0">
      <header className="px-5 py-4 border-b border-hairline">
        <div className="flex items-center justify-between mb-3">
          <div>
            <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono">Market</div>
            <h2 className="text-base font-semibold leading-tight">{cityName}</h2>
          </div>
          <div className="text-[10px] font-mono text-muted-foreground border border-hairline rounded px-2 py-1">
            LIVE · v3.3
          </div>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          <StatCard label="TRACKED" value={stats.total} />
          <StatCard label="CLEAN" value={`${stats.cleanPct}%`} tone="success" />
          <StatCard label="CLOSED" value={stats.closed} tone="danger" />
          <StatCard label="CLOUD" value={stats.cloud} />
          <StatCard label="GAPS" value={stats.gap} tone="danger" pulse={stats.gap > 0} />
        </div>
      </header>

      <div className="px-4 py-3 border-b border-hairline space-y-2">
        <div className="flex flex-wrap gap-1.5">
          <Toggle active={filters.onlyClean} onClick={() => setFilters({ ...filters, onlyClean: !filters.onlyClean })}
                  icon={<ShieldCheck className="h-3 w-3" />} label="Clean" />
          <Toggle active={filters.activeViolations} onClick={() => setFilters({ ...filters, activeViolations: !filters.activeViolations })}
                  icon={<AlertTriangle className="h-3 w-3" />} label="Violations" />
          <Toggle active={filters.highRated} onClick={() => setFilters({ ...filters, highRated: !filters.highRated })}
                  icon={<Star className="h-3 w-3" />} label="4+ stars" />
          <Toggle active={filters.cloudKitchen} onClick={() => setFilters({ ...filters, cloudKitchen: !filters.cloudKitchen })}
                  icon={<Cloud className="h-3 w-3" />} label="Cloud" />
          <Toggle active={filters.transparencyGap} onClick={() => setFilters({ ...filters, transparencyGap: !filters.transparencyGap })}
                  icon={<Zap className="h-3 w-3" />} label="Gap" danger />
        </div>
        <div className="relative flex items-center gap-2 text-[11px]">
          <ArrowUpDown className="h-3 w-3 text-muted-foreground" />
          <span className="font-mono uppercase tracking-wider text-muted-foreground text-[10px]">Sort</span>
          <button
            type="button"
            onClick={() => setSortOpen((open) => !open)}
            className="flex-1 min-w-0 bg-background border border-hairline rounded px-2 py-1 text-xs text-left focus:outline-none focus:border-primary truncate"
            aria-haspopup="listbox"
            aria-expanded={sortOpen}
          >
            {activeSortLabel}
          </button>
          {sortOpen && (
            <div className="absolute left-14 right-0 top-8 z-50 overflow-hidden rounded border border-hairline bg-popover shadow-xl" role="listbox">
              {SORT_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onSortChange(option.value);
                    setSortOpen(false);
                  }}
                  className={`block w-full px-2.5 py-2 text-left text-xs transition hover:bg-accent hover:text-accent-foreground ${
                    option.value === sortKey ? "bg-primary/10 text-primary" : "text-foreground"
                  }`}
                  role="option"
                  aria-selected={option.value === sortKey}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pt-3 pb-2 text-[10px] text-muted-foreground uppercase tracking-[0.2em] font-mono flex justify-between">
        <span>
          Entities {boundsActive && <span className="text-primary">· In View</span>}
        </span>
        <span>
          Showing {rows.length} / {sorted.length}
          {sorted.length < all.length ? ` · ${all.length} total` : ""}
        </span>
      </div>

      <div
        ref={listWrapRef}
        className="flex-1 overflow-y-auto overflow-x-hidden"
        onScroll={(event) => {
          const el = event.currentTarget;
          setScrollTop(el.scrollTop);
          if (el.scrollTop + el.clientHeight >= el.scrollHeight - ROW_HEIGHT * 3) loadMore();
        }}
      >
        {isPending ? (
          <div className="space-y-0">
            {Array.from({ length: Math.max(1, Math.floor(listH / ROW_HEIGHT)) }).map((_, i) => (
              <SkeletonRow key={i} style={{ height: ROW_HEIGHT }} />
            ))}
          </div>
        ) : sorted.length === 0 ? (
          <div className="p-6 text-center text-sm text-muted-foreground">
            No restaurants match these filters{boundsActive ? " in the current map view" : ""}.
          </div>
        ) : (
          <div className="relative" style={{ height: rowItems.length * ROW_HEIGHT }}>
            {virtualRows.map((_, offset) => {
              const index = virtualStart + offset;
              return (
                <Row
                  key={rowItems[index]?.id ?? `skeleton-${index}`}
                  index={index}
                  style={{ position: "absolute", top: index * ROW_HEIGHT, left: 0, right: 0, height: ROW_HEIGHT }}
                  items={rowItems}
                  selectedId={selectedId}
                  onSelect={onSelect}
                />
              );
            })}
          </div>
        )}
      </div>

    </aside>
  );
}

function StatCard({ label, value, tone, pulse }: { label: string; value: string | number; tone?: "success" | "danger"; pulse?: boolean }) {
  const cls = tone === "success" ? "text-success" : tone === "danger" ? "text-danger" : "text-foreground";
  return (
    <div className={`rounded bg-background border border-hairline p-2 ${pulse ? "kt-pulse" : ""}`}>
      <div className={`text-base font-bold tabular-nums font-mono ${cls}`}>{value}</div>
      <div className="text-[8px] uppercase tracking-[0.15em] text-muted-foreground font-mono">{label}</div>
    </div>
  );
}

function Toggle({ active, onClick, icon, label, danger }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string; danger?: boolean }) {
  const activeCls = danger ? "bg-danger text-danger-foreground border-danger" : "bg-primary text-primary-foreground border-primary";
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1 text-[11px] px-2 py-1 rounded border transition font-medium ${
        active ? activeCls : "bg-transparent text-muted-foreground border-hairline hover:text-foreground hover:border-primary/50"
      }`}
    >
      {icon} {label}
    </button>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Passed: "bg-success/15 text-success border-success/30",
    "Notice Issued": "bg-warning/15 text-warning border-warning/30",
    Suspended: "bg-danger/15 text-danger border-danger/30",
    Sealed: "bg-danger/15 text-danger border-danger/30",
  };
  const cls = map[status] ?? "bg-muted text-muted-foreground border-hairline";
  return <span className={`inline-block text-[9px] font-medium px-1.5 py-0.5 rounded border font-mono uppercase tracking-wider ${cls}`}>{status}</span>;
}
