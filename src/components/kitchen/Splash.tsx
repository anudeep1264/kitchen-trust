import { useEffect, useRef, useState } from "react";
import { ArrowRight, ShieldCheck, Globe2, Database, Activity, Compass, Sparkles, Map as MapIcon } from "lucide-react";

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

const TABS = [
  { id: "about", label: "About", icon: Compass },
  { id: "method", label: "Methodology", icon: Sparkles },
  { id: "mission", label: "Mission", icon: MapIcon },
] as const;

type TabId = (typeof TABS)[number]["id"];

const TAB_CONTENT: Record<TabId, { title: string; body: string; bullets: string[] }> = {
  about: {
    title: "An intelligence layer for trust.",
    body: "KitchenTrust unifies government inspection archives with crowd-sourced sentiment — turning fragmented signals into a single coherent map of where it is safe to eat.",
    bullets: ["Independent · non-commercial", "Editorial cadence: weekly", "Open methodology"],
  },
  method: {
    title: "How the index is built.",
    body: "Municipal datasets are ingested nightly, normalized through fuzzy entity-matching, then cross-referenced against Google Places and delivery platforms to surface the Transparency Gap.",
    bullets: ["Geohash + name similarity", "Confidence weighting per source", "Auditable provenance trail"],
  },
  mission: {
    title: "Why this matters.",
    body: "Travelers and residents deserve the same regulatory clarity that inspectors have. We exist to make hidden compliance data legible — without alarmism, without ads.",
    bullets: ["Built for travelers + regulators", "Zero advertising", "Public good infrastructure"],
  },
};

export function Splash({ ready, onEnter }: SplashProps) {
  const [dwellElapsed, setDwellElapsed] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [now, setNow] = useState<Date | null>(null);
  const [tab, setTab] = useState<TabId>("about");
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const cursorDotRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setMounted(true);
    setNow(new Date());
    const t = setTimeout(() => setDwellElapsed(true), 1800);
    const i = setInterval(() => setNow(new Date()), 1000);
    return () => {
      clearTimeout(t);
      clearInterval(i);
    };
  }, []);

  // Custom cursor — desktop only
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(hover: none)").matches) return;
    let raf = 0;
    let tx = 0, ty = 0, cx = 0, cy = 0;
    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      if (cursorDotRef.current) {
        cursorDotRef.current.style.transform = `translate3d(${tx - 2}px, ${ty - 2}px, 0)`;
      }
    };
    const loop = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${cx - 16}px, ${cy - 16}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    const onOver = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      const interactive = t.closest("button, a, [role=tab]");
      if (cursorRef.current) {
        cursorRef.current.dataset.hover = interactive ? "1" : "0";
      }
    };
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseover", onOver);
    raf = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      cancelAnimationFrame(raf);
    };
  }, []);

  const canEnter = ready && dwellElapsed;

  const handleEnter = () => {
    setLeaving(true);
    setTimeout(onEnter, 550);
  };

  const timestamp = now
    ? now.toISOString().replace("T", " · ").replace(/\.\d+Z$/, " UTC")
    : "—";

  return (
    <div
      className={`fixed inset-0 z-[2000] bg-[#1A1C1E] text-slate-200 transition-all duration-500 ${
        leaving ? "opacity-0 scale-[1.02] blur-sm" : "opacity-100 scale-100"
      }`}
    >
      {/* Custom cursor */}
      <div
        ref={cursorRef}
        data-hover="0"
        className="hidden md:block pointer-events-none fixed top-0 left-0 z-[2200] h-8 w-8 rounded-full border border-[#D4AF37]/60 mix-blend-difference transition-[width,height,border-color,opacity] duration-200 data-[hover=1]:h-10 data-[hover=1]:w-10 data-[hover=1]:border-[#E8D9A8] data-[hover=1]:bg-[#D4AF37]/10"
        style={{ willChange: "transform" }}
      />
      <div
        ref={cursorDotRef}
        className="hidden md:block pointer-events-none fixed top-0 left-0 z-[2201] h-1 w-1 rounded-full bg-[#E8D9A8]"
        style={{ willChange: "transform" }}
      />

      {/* Falling particles */}
      <FallingParticles />

      {/* Subtle grid + vignette */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(232,217,168,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(232,217,168,0.6) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,_transparent_0%,_rgba(0,0,0,0.6)_100%)]" />

      {/* Aurora glow */}
      <div className="pointer-events-none absolute -top-32 -left-32 h-[420px] w-[420px] rounded-full bg-[#D4AF37]/10 blur-[120px] kt-float-slow" />
      <div className="pointer-events-none absolute -bottom-32 -right-32 h-[460px] w-[460px] rounded-full bg-[#8C6F1F]/10 blur-[140px] kt-float-slower" />

      <div className="relative h-full w-full overflow-y-auto overscroll-contain">
        <div className="min-h-full flex flex-col">
          {/* Header */}
          <header className="flex items-center justify-between gap-3 px-4 sm:px-6 md:px-10 py-3.5 sm:py-5 border-b border-white/5 kt-rise" style={{ animationDelay: "60ms" }}>
            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
              <div className="h-6 w-6 sm:h-7 sm:w-7 shrink-0 rounded-sm border border-[#D4AF37]/50 grid place-items-center kt-pulse-brass">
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
              <span className="hidden md:inline tabular-nums" suppressHydrationWarning>
                {mounted ? timestamp : "—"}
              </span>
            </div>
          </header>

          {/* Main */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12">
            {/* LEFT */}
            <div className="relative lg:col-span-5 flex flex-col justify-between gap-8 sm:gap-10 p-6 sm:p-8 md:p-12 lg:p-14 border-b lg:border-b-0 lg:border-r border-white/5">
              <div className="font-mono text-[9px] sm:text-[10px] uppercase tracking-[0.25em] sm:tracking-[0.3em] text-[#D4AF37]/80 flex items-center gap-2 kt-rise" style={{ animationDelay: "120ms" }}>
                <span className="h-px w-6 sm:w-8 bg-[#D4AF37]/40" />
                Volume 02 · Edition MMXXVI
              </div>

              <div className="flex items-center justify-center kt-rise" style={{ animationDelay: "180ms" }}>
                <EnsoMark />
              </div>

              <div className="kt-rise" style={{ animationDelay: "260ms" }}>
                <h1 className="font-serif text-[32px] sm:text-[44px] md:text-[56px] leading-[1.05] tracking-tight text-slate-100">
                  <RevealWord delay={0}>Hygiene,</RevealWord>
                  <br />
                  <span className="italic text-[#E8D9A8]">
                    <RevealWord delay={120}>made&nbsp;legible.</RevealWord>
                  </span>
                </h1>
                <p className="mt-4 sm:mt-5 max-w-md text-[12.5px] sm:text-[13.5px] leading-relaxed text-slate-400">
                  A geospatial intelligence layer that reconciles municipal food-safety records
                  with consumer review platforms — for travelers, regulators, and operators who
                  refuse to choose between data and design.
                </p>
              </div>
            </div>

            {/* RIGHT */}
            <div className="lg:col-span-7 p-6 sm:p-8 md:p-12 lg:p-14 flex flex-col gap-6 sm:gap-8">
              {/* Tabs */}
              <div className="kt-rise" style={{ animationDelay: "200ms" }}>
                <div className="relative inline-flex items-center gap-1 p-1 rounded-sm border border-white/5 bg-white/[0.02] backdrop-blur-md">
                  {TABS.map((t) => {
                    const Icon = t.icon;
                    const active = tab === t.id;
                    return (
                      <button
                        key={t.id}
                        role="tab"
                        onClick={() => setTab(t.id)}
                        className={`relative z-10 inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-sm font-mono text-[10px] sm:text-[10.5px] uppercase tracking-[0.2em] transition-colors duration-300 ${
                          active ? "text-[#1A1C1E]" : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {active && (
                          <span className="absolute inset-0 -z-10 rounded-sm bg-[#E8D9A8] kt-tab-pop" />
                        )}
                        <Icon className="h-3 w-3" />
                        {t.label}
                      </button>
                    );
                  })}
                </div>

                <div key={tab} className="mt-5 kt-tab-content">
                  <h2 className="font-serif text-xl sm:text-2xl text-slate-100 tracking-tight">
                    {TAB_CONTENT[tab].title}
                  </h2>
                  <p className="mt-2 text-[12.5px] sm:text-[13px] leading-relaxed text-slate-400 max-w-xl">
                    {TAB_CONTENT[tab].body}
                  </p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {TAB_CONTENT[tab].bullets.map((b, i) => (
                      <li
                        key={b}
                        className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-[#E8D9A8]/80 border border-[#D4AF37]/20 rounded-sm px-2 py-1 kt-rise"
                        style={{ animationDelay: `${i * 80}ms` }}
                      >
                        {b}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Stats grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-white/5 border border-white/5 rounded-sm overflow-hidden kt-rise" style={{ animationDelay: "300ms" }}>
                {STATS.map((s, i) => (
                  <div
                    key={s.label}
                    className="bg-[#1A1C1E] p-3.5 sm:p-4 transition-colors duration-300 hover:bg-white/[0.02] kt-rise"
                    style={{ animationDelay: `${340 + i * 70}ms` }}
                  >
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
                {[
                  { i: "01", icon: <Database className="h-3.5 w-3.5" />, title: "Aggregate", body: "Distributed municipal inspection records normalized into a single spatial directory." },
                  { i: "02", icon: <Activity className="h-3.5 w-3.5" />, title: "Reconcile", body: "Fuzzy entity-matching maps health infractions against live consumer star ratings." },
                  { i: "03", icon: <ShieldCheck className="h-3.5 w-3.5" />, title: "Disclose", body: "Transparency Gap detection surfaces venues where review scores diverge from inspections." },
                ].map((p, idx) => (
                  <Pillar key={p.i} {...p} delay={420 + idx * 90} />
                ))}
              </div>

              {/* Compliance + CTA */}
              <div className="mt-auto rounded-sm border border-white/5 bg-white/[0.015] p-4 sm:p-5 md:p-6 backdrop-blur-md kt-rise" style={{ animationDelay: "640ms" }}>
                <div className="flex items-center gap-2 font-mono text-[9.5px] sm:text-[10px] uppercase tracking-[0.22em] sm:tracking-[0.25em] text-slate-400 mb-3 sm:mb-4">
                  <Globe2 className="h-3 w-3 text-[#D4AF37]/80 kt-spin-slow" />
                  Compliance frameworks tracked
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5 sm:mb-6">
                  {COMPLIANCE.map((c, i) => (
                    <div
                      key={c.code}
                      className="border-l border-[#D4AF37]/30 pl-3 kt-rise hover:border-[#E8D9A8] transition-colors"
                      style={{ animationDelay: `${680 + i * 60}ms` }}
                    >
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
                    className="group relative inline-flex items-center justify-center gap-3 px-4 sm:px-5 py-3 rounded-sm bg-[#D4AF37] text-[#1A1C1E] font-mono text-[10.5px] sm:text-[11px] uppercase tracking-[0.22em] sm:tracking-[0.25em] font-semibold transition-all duration-300 hover:bg-[#E8D9A8] hover:shadow-[0_0_40px_-8px_rgba(212,175,55,0.6)] disabled:bg-slate-800/50 disabled:text-slate-600 disabled:cursor-not-allowed disabled:shadow-none w-full sm:w-auto overflow-hidden"
                  >
                    <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/40 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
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

      <style>{`
        @keyframes kt-rise {
          0% { opacity: 0; transform: translateY(14px); filter: blur(6px); }
          100% { opacity: 1; transform: translateY(0); filter: blur(0); }
        }
        .kt-rise { animation: kt-rise 0.7s cubic-bezier(0.22, 1, 0.36, 1) both; }

        @keyframes kt-tab-pop {
          0% { opacity: 0; transform: scale(0.92); }
          100% { opacity: 1; transform: scale(1); }
        }
        .kt-tab-pop { animation: kt-tab-pop 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both; }

        @keyframes kt-tab-content {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .kt-tab-content { animation: kt-tab-content 0.4s ease-out both; }

        @keyframes kt-float-slow {
          0%, 100% { transform: translate(0,0); }
          50% { transform: translate(30px, 20px); }
        }
        .kt-float-slow { animation: kt-float-slow 18s ease-in-out infinite; }
        @keyframes kt-float-slower {
          0%, 100% { transform: translate(0,0); }
          50% { transform: translate(-25px, -15px); }
        }
        .kt-float-slower { animation: kt-float-slower 24s ease-in-out infinite; }

        @keyframes kt-pulse-brass {
          0%, 100% { box-shadow: 0 0 0 0 rgba(212,175,55,0.0); }
          50% { box-shadow: 0 0 0 4px rgba(212,175,55,0.15); }
        }
        .kt-pulse-brass { animation: kt-pulse-brass 3s ease-in-out infinite; }

        @keyframes kt-spin-slow { to { transform: rotate(360deg); } }
        .kt-spin-slow { animation: kt-spin-slow 20s linear infinite; }

        @keyframes kt-fall {
          0% { transform: translate3d(0, -10vh, 0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { transform: translate3d(var(--kt-drift, 0px), 110vh, 0); opacity: 0; }
        }
        .kt-particle { animation: kt-fall linear infinite; }

        @keyframes kt-reveal-word {
          0% { opacity: 0; transform: translateY(80%); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .kt-reveal-word > span { display: inline-block; animation: kt-reveal-word 0.9s cubic-bezier(0.22, 1, 0.36, 1) both; }
      `}</style>
    </div>
  );
}

function RevealWord({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) {
  return (
    <span className="kt-reveal-word inline-block overflow-hidden align-bottom">
      <span style={{ animationDelay: `${delay}ms` }}>{children}</span>
    </span>
  );
}

function Pillar({
  i,
  icon,
  title,
  body,
  delay,
}: {
  i: string;
  icon: React.ReactNode;
  title: string;
  body: string;
  delay: number;
}) {
  return (
    <div
      className="group relative rounded-sm border border-white/5 bg-white/[0.015] p-4 sm:p-5 hover:border-[#D4AF37]/40 hover:-translate-y-0.5 hover:shadow-[0_10px_40px_-20px_rgba(212,175,55,0.5)] transition-all duration-500 kt-rise overflow-hidden"
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="pointer-events-none absolute inset-x-0 -top-px h-px bg-gradient-to-r from-transparent via-[#D4AF37]/60 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-[1200ms]" />
      <div className="flex items-center justify-between mb-2.5 sm:mb-3">
        <span className="font-mono text-[9.5px] sm:text-[10px] tracking-[0.22em] sm:tracking-[0.25em] text-slate-500">{i}</span>
        <span className="text-[#D4AF37]/70 group-hover:text-[#E8D9A8] transition-colors">{icon}</span>
      </div>
      <div className="font-serif text-base sm:text-lg text-slate-100 tracking-tight">{title}</div>
      <p className="mt-1.5 sm:mt-2 text-[12px] sm:text-[12.5px] leading-relaxed text-slate-400">{body}</p>
    </div>
  );
}

function FallingParticles() {
  // Deterministic seed so SSR + client agree
  const particles = Array.from({ length: 28 }).map((_, i) => {
    const seed = (i * 9301 + 49297) % 233280;
    const r = seed / 233280;
    const left = (r * 100).toFixed(2);
    const drift = ((r - 0.5) * 120).toFixed(0);
    const dur = 12 + ((seed % 1000) / 1000) * 14;
    const delay = -((seed % 100) / 100) * dur;
    const size = 1 + (seed % 3);
    const opacity = 0.15 + (seed % 50) / 200;
    return { i, left, drift, dur, delay, size, opacity };
  });
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {particles.map((p) => (
        <span
          key={p.i}
          className="kt-particle absolute top-0 rounded-full bg-[#E8D9A8]"
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            opacity: p.opacity,
            animationDuration: `${p.dur}s`,
            animationDelay: `${p.delay}s`,
            ["--kt-drift" as string]: `${p.drift}px`,
            boxShadow: "0 0 6px rgba(232,217,168,0.4)",
          }}
        />
      ))}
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
        <circle cx="100" cy="100" r="92" fill="none" stroke="rgba(212,175,55,0.06)" strokeWidth="1" className="kt-spin-slow" style={{ transformOrigin: "100px 100px" }} />
        <circle cx="100" cy="100" r="86" fill="none" stroke="rgba(212,175,55,0.1)" strokeWidth="1" strokeDasharray="2 4" />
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
