import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";

interface SplashProps {
  ready: boolean;
  onEnter: () => void;
}

const COMPLIANCE = [
  "FSSAI Schedule 4 (India)",
  "FHRS (United Kingdom)",
  "NYC DOHMH Letter Grades (USA)",
  "Google Pulse Discrepancy Index",
];

export function Splash({ ready, onEnter }: SplashProps) {
  // Minimum dwell so the animation reads even on fast networks
  const [dwellElapsed, setDwellElapsed] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setDwellElapsed(true), 2500);
    return () => clearTimeout(t);
  }, []);

  const canEnter = ready && dwellElapsed;

  const handleEnter = () => {
    setLeaving(true);
    setTimeout(onEnter, 450);
  };

  return (
    <div
      className={`fixed inset-0 z-[2000] bg-[#1A1C1E] text-slate-200 transition-all duration-500 ${
        leaving ? "opacity-0 scale-[1.02]" : "opacity-100 scale-100"
      }`}
    >
      <div className="h-full w-full overflow-y-auto">
        <div className="min-h-full flex flex-col">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2">
            {/* LEFT — Brass Enso */}
            <div className="relative flex items-center justify-center p-8 md:p-12 min-h-[55vh] md:min-h-screen border-b md:border-b-0 md:border-r border-white/5">
              <EnsoMark />
              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center w-full px-6">
                {canEnter ? (
                  <button
                    onClick={handleEnter}
                    className="group inline-flex items-center gap-3 px-6 py-3 rounded-md bg-slate-800/40 border border-[#D4AF37]/40 hover:border-[#D4AF37]/80 hover:bg-slate-800/60 text-[#E8D9A8] font-mono text-xs uppercase tracking-[0.25em] transition-all duration-300 backdrop-blur-sm animate-fade-in"
                  >
                    Enter Intelligence Dashboard
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </button>
                ) : (
                  <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-slate-500 animate-pulse">
                    {ready ? "Calibrating Interface…" : "Synchronizing Geospatial Records…"}
                  </p>
                )}
              </div>
            </div>

            {/* RIGHT — Manifesto */}
            <div className="p-8 md:p-12 lg:p-16 flex items-center">
              <div className="w-full max-w-xl mx-auto rounded-lg border border-white/5 bg-white/[0.015] p-7 md:p-9 shadow-2xl">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.3em] text-[#D4AF37]/80 mb-5">
                  <span className="h-px w-6 bg-[#D4AF37]/50" />
                  Project Blueprint &amp; Manifesto
                </div>
                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight text-slate-100 leading-tight">
                  KitchenTrust
                </h1>
                <p className="mt-1 text-[11px] font-mono uppercase tracking-[0.2em] text-slate-500">
                  Global Restaurant Hygiene Intelligence
                </p>

                <Section label="A · The Problem">
                  Online food delivery apps prioritize speed, convenience, and user-generated taste
                  reviews, completely hiding official government food safety inspections. Cloud
                  kitchens operate behind closed physical storefronts, leaving consumers blind to
                  active health violations, pest contamination histories, or expired food safety
                  licensing.
                </Section>

                <Section label="B · The Solution &amp; Methodology">
                  KitchenTrust bridges this data asymmetry gap. Our architecture aggregates
                  distributed municipal records, official hygiene audits, and digital menus into a
                  single spatial directory. We run fuzzy entity-matching string distance algorithms
                  to map public health infractions alongside user star ratings.
                </Section>

                <div className="mt-6">
                  <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-400 mb-3">
                    C · Compliance Standards Tracked
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {COMPLIANCE.map((c) => (
                      <span
                        key={c}
                        className="inline-flex items-center px-2.5 py-1 rounded border border-[#D4AF37]/25 bg-slate-900/40 font-mono text-[10px] tracking-wide text-slate-300"
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <footer className="px-6 py-4 text-center font-mono text-[10px] tracking-[0.2em] uppercase text-slate-600 border-t border-white/5">
            KitchenTrust Platform v2.0 • Geospatial Open-Data Engine • Engineered for Global
            Consumer Safety Transparency.
          </footer>
        </div>
      </div>
    </div>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <div className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-400 mb-2">
        {label}
      </div>
      <p className="text-[13.5px] leading-relaxed text-slate-300/90">{children}</p>
    </div>
  );
}

function EnsoMark() {
  return (
    <div className="relative w-[260px] h-[260px] md:w-[320px] md:h-[320px]">
      <svg viewBox="0 0 200 200" className="w-full h-full -rotate-90">
        <defs>
          <linearGradient id="brass" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="50%" stopColor="#E8D9A8" />
            <stop offset="100%" stopColor="#8C6F1F" />
          </linearGradient>
        </defs>
        <circle
          cx="100"
          cy="100"
          r="86"
          fill="none"
          stroke="rgba(212,175,55,0.08)"
          strokeWidth="1"
        />
        <circle
          cx="100"
          cy="100"
          r="80"
          fill="none"
          stroke="url(#brass)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="502.65"
          strokeDashoffset="502.65"
          style={{
            animation: "kt-enso-draw 2.4s cubic-bezier(0.7,0,0.3,1) forwards",
          }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center">
        <div className="text-center">
          <div className="font-mono text-[10px] uppercase tracking-[0.45em] text-[#D4AF37]/80">
            Kitchen
          </div>
          <div className="font-mono text-[10px] uppercase tracking-[0.45em] text-slate-400 mt-1">
            Trust
          </div>
        </div>
      </div>
      <style>{`
        @keyframes kt-enso-draw {
          to { stroke-dashoffset: 0; }
        }
      `}</style>
    </div>
  );
}
