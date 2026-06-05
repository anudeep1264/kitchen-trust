import { useEffect, useState } from "react";
import { ArrowRight, ShieldCheck, Globe2, Database, Activity } from "lucide-react";

interface SplashProps {
  ready: boolean;
  onEnter: () => void;
}

const COMPLIANCE = [
  { code: "FSSAI", region: "India · Schedule 4" },
  { code: "FHRS", region: "United Kingdom" },
  { code: "DOHMH", region: "New York City" },
  { code: "PULSE", region: "Google Discrepancy Index" },
];

const STATS = [
  { value: "12,480", label: "Venues Indexed" },
  { value: "47", label: "Municipal Sources" },
  { value: "6", label: "Global Markets" },
  { value: "99.2%", label: "Match Confidence" },
];

export function Splash({ ready, onEnter }: SplashProps) {
  const [dwellElapsed, setDwellElapsed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setTimeout(() => setDwellElapsed(true), 1800);
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => {
      clearTimeout(t);
      clearInterval(i);
    };
  }, []);

  const canEnter = ready && dwellElapsed;

  const handleEnter = () => {
    setLeaving(true);
    setTimeout(onEnter, 450);
  };

  const timestamp = now
    .toISOString()
    .replace("T", " · ")
    .replace(/\.\d+Z$/, " UTC");

  return (
    <div
      className={`fixed inset-0 z-[2000] bg-[#1A1C1E] text-slate-200 transition-all duration-500 ${
        leaving ? "opacity-0 scale-[1.01]" : "opacity-100 scale-100"
      }`}
    >
      {/* Subtle grid + vignette */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(232,217,168,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(232,217,168,0.6) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_0%,_rgba(0,0,0,0.55)_100%)]" />

      <div className="relative h-full w-full overflow-y-auto overscroll-contain">
        <div className="min-h-full flex flex-col">
          {/* Header strip */}
          <header className="flex items-center justify-between gap-3 px-4 sm:px-6 md:px-10 py-3.5 sm:py-5 border-b border-white/5">
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="h-6 w-6 sm:h-7 sm:w-7 shrink-0 rounded-sm border border-[#D4AF37]/50 grid place-items-center">
                <span className="font-mono text-[9px] sm:text-[10px] text-[#D4AF37] tracking-widest">KT</span>
              </div>
              <div className="leading-tight min-w-0">
                <div className="text-xs sm:text-[13px] font-semibold tracking-tight text-slate-100 truncate">KitchenTrust</div>
                <div className="font-mono text-[8px] sm:text-[9px] uppercase tracking-[0.22em] sm:tracking-[0.25em] text-slate-500 truncate">
                  Intelligence Platform
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 sm:gap-5 font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.2em] sm:tracking-[0.25em] text-slate-500 shrink-0">
              <span className="flex items-center gap-1.5">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60 animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                Live
              </span>
              <span className="hidden md:inline">{timestamp}</span>
            </div>
          </header>

          {/* Main */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT — Brand + Enso */}
            <div className="relative lg:col-span-5 flex flex-col justify-between gap-8 sm:gap-10 p-6 sm:p-8 md:p-12 lg:p-14 border-b lg:border-b-0 lg:border-r border-white/5">
              <div className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.3em] text-[#D4AF37]/80 flex items-center gap-2">
                <span className="h-px w-6 sm:w-8 bg-[#D4AF37]/40" />
                Volume 02 · Edition MMXXVI
              </div>

              <div className="flex items-center justify-center">
                <EnsoMark />
              </div>

              <div>
                <h1 className="font-serif text-[32px] sm:text-[44px] md:text-[56px] leading-[1.05] tracking-tight text-slate-100">
                  Hygiene,
                  <br />
                  <span className="italic text-[#E8D9A8]">made legible.</span>
                </h1>
                <p className="mt-4 sm:mt-5 max-w-md text-[12.5px] sm:text-[13.5px] leading-relaxed text-slate-400">
                  A geospatial intelligence layer that reconciles municipal food-safety records
                  with consumer review platforms — for travelers, regulators, and operators who
                  refuse to choose between data and design.
                </p>
              </div>
            </div>

            {/* RIGHT — Manifesto + Stats */}
            <div className="lg:col-span-7 p-6 sm:p-8 md:p-12 lg:p-14 flex flex-col gap-6 sm:gap-8">
              {/* Stats grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 border border-white/5 rounded-sm overflow-hidden">
                {STATS.map((s) => (
                  <div key={s.label} className="bg-[#1A1C1E] p-3.5 sm:p-4">
                    <div className="font-serif text-xl sm:text-2xl md:text-3xl text-slate-100 tracking-tight">
                      {s.value}
                    </div>
                    <div className="mt-1 font-mono text-[9px] sm:text-[9.5px] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-slate-500">
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>

              {/* Three pillars */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
                <Pillar
                  index="01"
                  icon={<Database className="h-3.5 w-3.5" />}
                  title="Aggregate"
                  body="Distributed municipal inspection records normalized into a single spatial directory."
                />
                <Pillar
                  index="02"
                  icon={<Activity className="h-3.5 w-3.5" />}
                  title="Reconcile"
                  body="Fuzzy entity-matching maps health infractions against live consumer star ratings."
                />
                <Pillar
                  index="03"
                  icon={<ShieldCheck className="h-3.5 w-3.5" />}
                  title="Disclose"
                  body="Transparency Gap detection surfaces venues where review scores diverge from inspections."
                />
              </div>

              {/* Compliance + CTA */}
              <div className="mt-auto rounded-sm border border-white/5 bg-white/[0.015] p-4 sm:p-5 md:p-6 backdrop-blur-md">
                <div className="flex items-center gap-2 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.22em] sm:tracking-[0.25em] text-slate-400 mb-3 sm:mb-4">
                  <Globe2 className="h-3 w-3 text-[#D4AF37]/80" />
                  Compliance frameworks tracked
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5 sm:mb-6">
                  {COMPLIANCE.map((c) => (
                    <div key={c.code} className="border-l border-[#D4AF37]/30 pl-3">
                      <div className="font-mono text-[10.5px] sm:text-[11px] tracking-wider text-[#E8D9A8]">
                        {c.code}
                      </div>
                      <div className="font-mono text-[8.5px] sm:text-[9px] uppercase tracking-[0.16em] sm:tracking-[0.18em] text-slate-500 mt-0.5">
                        {c.region}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-4 border-t border-white/5">
                  <div className="font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.22em] sm:tracking-[0.25em] text-slate-500">
                    {canEnter ? (
                      <span className="text-emerald-400/80">● System ready</span>
                    ) : (
                      <span className="animate-pulse">
                        {ready ? "Calibrating interface…" : "Synchronizing records…"}
                      </span>
                    )}
                  </div>
                  <button
                    onClick={handleEnter}
                    disabled={!canEnter}
                    className="group inline-flex items-center justify-center gap-3 px-4 sm:px-5 py-3 rounded-sm bg-[#D4AF37] text-[#1A1C1E] font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.22em] sm:tracking-[0.25em] font-semibold transition-all duration-300 hover:bg-[#E8D9A8] disabled:bg-slate-800/50 disabled:text-slate-600 disabled:cursor-not-allowed w-full sm:w-auto"
                  >
                    Enter Dashboard
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1 group-disabled:translate-x-0" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          <footer className="px-4 sm:px-6 md:px-10 py-3 sm:py-4 flex flex-col sm:flex-row items-center justify-between gap-1.5 sm:gap-2 text-center font-mono text-[8.5px] sm:text-[9.5px] tracking-[0.18em] sm:tracking-[0.2em] uppercase text-slate-600 border-t border-white/5">
            <span>KitchenTrust v2.0 · Geospatial Open-Data Engine</span>
            <span className="hidden sm:inline">Engineered for Global Consumer Safety Transparency</span>
          </footer>
        </div>
      </div>
    </div>
  );
}

function Pillar({
  index,
  icon,
  title,
  body,
}: {
  index: string;
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <div className="group relative rounded-sm border border-white/5 bg-white/[0.015] p-4 sm:p-5 hover:border-[#D4AF37]/30 transition-colors duration-300">
      <div className="flex items-center justify-between mb-2.5 sm:mb-3">
        <span className="font-mono text-[9.5px] sm:text-[10px] tracking-[0.22em] sm:tracking-[0.25em] text-slate-500">{index}</span>
        <span className="text-[#D4AF37]/70">{icon}</span>
      </div>
      <div className="font-serif text-base sm:text-lg text-slate-100 tracking-tight">{title}</div>
      <p className="mt-1.5 sm:mt-2 text-[12px] sm:text-[12.5px] leading-relaxed text-slate-400">{body}</p>
    </div>
  );
}

function EnsoMark() {
  return (
    <div className="relative w-[180px] h-[180px] sm:w-[220px] sm:h-[220px] md:w-[260px] md:h-[260px] lg:w-[280px] lg:h-[280px]">
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
        <defs>
          <linearGradient id="brass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="50%" stopColor="#E8D9A8" />
            <stop offset="100%" stopColor="#8C6F1F" />
          </linearGradient>
        </defs>
        <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(212,175,55,0.06)" strokeWidth="1" />
        <circle cx="100" cy="100" r="86" fill="none" stroke="rgba(212,175,55,0.08)" strokeWidth="1" strokeDasharray="2 4" />
        <circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="url(#brass)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray="502.65"
          strokeDashoffset="502.65"
          style={{ animation: "kt-enso-draw 2.4s cubic-bezier(0.7,0,0.3,1) forwards" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="font-mono text-[8.5px] sm:text-[9px] uppercase tracking-[0.45em] sm:tracking-[0.5em] text-[#D4AF37]/80">
            Est · 2026
          </div>
          <div className="font-serif text-xl sm:text-2xl text-slate-100 mt-1.5 sm:mt-2 tracking-tight">KT</div>
          <div className="font-mono text-[8.5px] sm:text-[9px] uppercase tracking-[0.4em] sm:tracking-[0.45em] text-slate-500 mt-1.5 sm:mt-2">
            Trust Index
          </div>
        </div>
      </div>
      <style>{`@keyframes kt-enso-draw { to { stroke-dashoffset: 0; } }`}</style>
    </div>
  );
}
