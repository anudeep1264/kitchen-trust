import { X, Star, Clock, AlertOctagon, ShieldCheck, FileWarning, Truck, Cloud, FlaskConical } from "lucide-react";
import type { Restaurant } from "@/lib/kitchen-data";
import { StatusBadge } from "./Sidebar";

export function DetailDrawer({ restaurant, onClose }: { restaurant: Restaurant | null; onClose: () => void }) {
  if (!restaurant) return null;
  const r = restaurant;
  const ins = r.inspection;
  const daysAgo = ins ? Math.floor((Date.now() - new Date(ins.inspection_date).getTime()) / 86400000) : null;
  const auditDate = ins?.last_chemical_audit ? new Date(ins.last_chemical_audit).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : null;

  return (
    <div className="fixed inset-0 z-[1000] flex justify-end pointer-events-none">
      <button
        onClick={onClose}
        className="absolute inset-0 bg-background/60 backdrop-blur-sm pointer-events-auto animate-in fade-in"
        aria-label="Close"
      />
      <div className="relative pointer-events-auto w-full max-w-xl h-full bg-card border-l border-border overflow-y-auto animate-in slide-in-from-right">
        <header className="sticky top-0 bg-card/95 backdrop-blur border-b border-border px-6 py-4 flex items-start justify-between gap-3 z-10">
          <div>
            <p className="text-xs text-muted-foreground">{r.registered_name}</p>
            <h2 className="text-xl font-semibold">{r.display_name}</h2>
            <p className="text-xs text-muted-foreground mt-0.5">{r.street_address}</p>
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className="text-[11px] text-muted-foreground">FSSAI · {r.fssai_license_number}</span>
              <span className="text-[11px] font-semibold text-foreground">{r.price_bucket}</span>
              {r.cloud_kitchen && (
                <span className="inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded border bg-primary/15 text-primary border-primary/30">
                  <Cloud className="h-3 w-3" /> Cloud Kitchen
                </span>
              )}
            </div>
          </div>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground p-1 rounded-md hover:bg-accent">
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="grid grid-cols-2 gap-px bg-border">
          {/* App Reality */}
          <section className="bg-card p-5 space-y-4">
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Truck className="h-3.5 w-3.5" /> The App Reality
            </h3>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tabular-nums">{r.avg_rating || "—"}</span>
                <Star className="h-4 w-4 fill-warning text-warning" />
              </div>
              <p className="text-xs text-muted-foreground">Avg rating · {r.total_reviews.toLocaleString("en-IN")} reviews</p>
            </div>
            <div className="space-y-2">
              {r.listings.map((l) => (
                <div key={l.platform_name} className="flex justify-between items-center text-sm py-1.5 border-b border-border last:border-0">
                  <div>
                    <div className="font-medium">{l.platform_name}</div>
                    <div className="text-[10px] text-muted-foreground">{l.app_review_count.toLocaleString("en-IN")} reviews · {l.price_bucket}</div>
                  </div>
                  <span className="flex items-center gap-1 text-warning">
                    <Star className="h-3 w-3 fill-warning" /> {l.app_rating.toFixed(1)}
                  </span>
                </div>
              ))}
            </div>
            <div className="text-xs text-muted-foreground flex items-center gap-1.5 pt-2">
              <Clock className="h-3.5 w-3.5" /> Delivery ~30 min avg
            </div>
          </section>

          {/* Compliance Reality */}
          <section className="bg-card p-5 space-y-4">
            <h3 className="text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5" /> The Compliance Reality
            </h3>
            <div>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold tabular-nums">{ins?.score_percentage ?? "—"}<span className="text-sm text-muted-foreground">%</span></span>
                <span className="ml-2 text-xs font-bold px-1.5 py-0.5 rounded bg-muted">Grade {ins?.hygiene_grade ?? "?"}</span>
              </div>
              <p className="text-xs text-muted-foreground">Hygiene score</p>
            </div>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <StatusBadge status={ins?.status ?? "Unknown"} />
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Last inspected</span>
                <span>{daysAgo !== null ? `${daysAgo}d ago` : "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground flex items-center gap-1"><FlaskConical className="h-3 w-3" /> Chemical audit</span>
                <span>{auditDate ?? "—"}</span>
              </div>
            </div>
          </section>
        </div>

        <section className="p-6">
          <h3 className="text-sm font-semibold flex items-center gap-1.5 mb-3">
            <FileWarning className="h-4 w-4 text-danger" /> Active Violations
          </h3>
          {ins && ins.violations.length > 0 ? (
            <ul className="space-y-2">
              {ins.violations.map((v, i) => (
                <li key={i} className="flex items-start gap-2 text-sm bg-danger/10 border border-danger/30 rounded-md p-3">
                  <AlertOctagon className="h-4 w-4 text-danger shrink-0 mt-0.5" />
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground bg-success/10 border border-success/30 rounded-md p-3 flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-success" /> No active violations on record.
            </p>
          )}
        </section>

        {(ins?.status === "Sealed" || ins?.status === "Suspended") && (
          <div className="mx-6 mb-6 rounded-lg border border-danger/40 bg-danger/15 p-4">
            <p className="text-sm font-semibold text-danger">⚠ This kitchen has been {ins.status.toLowerCase()} by health authorities.</p>
            <p className="text-xs text-danger/80 mt-1">It may still be listed and accepting orders on delivery apps.</p>
          </div>
        )}
      </div>
    </div>
  );
}
