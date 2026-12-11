"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { X } from "lucide-react";
import { FUTURE, PARK1, PARK2, SITE, SLOTS, VILLA } from "./layout";
import { ROADS } from "./walk";
import { VILLA_INFO } from "./villaSpec";

type R4 = { x0: number; x1: number; z0: number; z1: number };
const rect = (r: R4) => ({ x: r.x0, y: r.z0, width: r.x1 - r.x0, height: r.z1 - r.z0 });
const CLUB: R4 = { x0: -175.45, x1: -127, z0: -37, z1: 12.7 };

const TOURS = [
  { id: "full", label: "Full tour", note: "Gate to terrace, everything" },
  { id: "clubhouse", label: "Clubhouse", note: "Reception, gym, games, pool" },
  { id: "parks", label: "Gardens & play", note: "Both parks, end to end" },
];

/** Footprint of a villa slot on the plan (rotated slots swap width and depth). */
function slotRect(s: (typeof SLOTS)[number]) {
  const v = VILLA[s.type];
  const along = Math.abs(Math.sin(s.rot)) > 0.5;
  const w = along ? v.d : v.w;
  const h = along ? v.w : v.d;
  return { x: s.x - w / 2 + 0.5, y: s.z - h / 2 + 0.5, width: w - 1, height: h - 1 };
}

export function Explorer({ current, onPick, onClose }: { current: string; onPick: (id: string) => void; onClose: () => void }) {
  const [hover, setHover] = useState<string | null>(null);
  const describe = (id: string | null) => {
    if (!id) return "Tap a villa, a road, the clubhouse or a park.";
    if (id === "clubhouse") return "The Whispering Club — walk through every room";
    if (id === "parks") return "Gardens & play — walk both parks";
    if (id.startsWith("road-")) {
      const r = ROADS.find((q) => q.id === id.slice(5));
      return r ? `${r.name} — walk the whole road` : "";
    }
    if (id.startsWith("villa-")) {
      const s = SLOTS.find((q) => q.id === id.slice(6));
      return s ? `Villa ${s.id} · ${VILLA_INFO[s.type].name} · ${VILLA_INFO[s.type].sub.split(" · ").slice(0, 2).join(" · ")}` : "";
    }
    return "";
  };
  const on = (id: string) => ({
    onClick: () => onPick(id),
    onMouseEnter: () => setHover(id),
    onMouseLeave: () => setHover((h) => (h === id ? null : h)),
    style: { cursor: "pointer" },
    role: "button",
    "aria-label": describe(id),
  });
  const hot = (id: string) => hover === id || current === id;

  return (
    <motion.div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-ink/60 p-3 backdrop-blur-sm sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="max-h-full w-full min-w-0 max-w-6xl overflow-y-auto rounded-3xl bg-paper p-5 text-ink shadow-2xl sm:p-7"
        initial={{ y: 24, scale: 0.98 }}
        animate={{ y: 0, scale: 1 }}
        exit={{ y: 24, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Choose what to explore"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="eyebrow text-bloom">Explore</p>
            <h2 className="display mt-1 text-[clamp(1.8rem,4vw,2.8rem)]">What would you like to walk through?</h2>
          </div>
          <button onClick={onClose} className="rounded-full border border-line p-2 transition hover:bg-cream" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {TOURS.map((t) => (
            <button
              key={t.id}
              onClick={() => onPick(t.id)}
              className={`rounded-2xl border px-4 py-2.5 text-left transition ${
                current === t.id ? "border-bloom bg-bloom text-white" : "border-line bg-white hover:border-bloom"
              }`}
            >
              <span className="block text-sm font-semibold">{t.label}</span>
              <span className={`block text-xs ${current === t.id ? "text-white/80" : "text-muted"}`}>{t.note}</span>
            </button>
          ))}
        </div>

        {/* site plan */}
        <div className="mt-5 overflow-x-auto rounded-2xl bg-[#e9f1e3] p-2">
          <svg viewBox="-218 -50 412 92" className="block min-w-[720px] w-full select-none">
            <rect {...rect(SITE)} fill="#e7d3c6" rx={2} />
            <rect {...rect(FUTURE)} fill="#b9d79c" rx={2} />
            <text x={(FUTURE.x0 + FUTURE.x1) / 2} y={2} fontSize={4} textAnchor="middle" fill="#56704a">Phase 2</text>
            {/* public road + gate */}
            <rect x={-200} y={-50} width={13} height={92} fill="#8b8c91" />
            <rect x={-187} y={19.3} width={6} height={11.5} fill="#cdb7a8" />

            {/* parks */}
            {[PARK1, PARK2].map((p) => (
              <g key={p.x0} {...on("parks")}>
                <rect {...rect(p)} fill={hot("parks") ? "#5aa53d" : "#74b354"} rx={1.5} />
                <text x={(p.x0 + p.x1) / 2} y={1.8} fontSize={4} textAnchor="middle" fill="#fff" style={{ pointerEvents: "none" }}>
                  {p === PARK1 ? "Park 1 · Floral Garden" : "Park 2 · Play & Amphitheatre"}
                </text>
              </g>
            ))}

            {/* clubhouse */}
            <g {...on("clubhouse")}>
              <rect {...rect(CLUB)} fill={hot("clubhouse") ? "#d92c66" : "#f6efe4"} stroke="#d92c66" strokeWidth={0.6} rx={1.5} />
              <rect x={-144.3} y={-15.2} width={9} height={25.4} fill="#39b4dc" style={{ pointerEvents: "none" }} />
              <text x={-161} y={-10} fontSize={3.6} textAnchor="middle" fill={hot("clubhouse") ? "#fff" : "#d92c66"} style={{ pointerEvents: "none" }}>
                Clubhouse
              </text>
            </g>

            {/* roads */}
            {ROADS.map((r) => {
              const id = `road-${r.id}`;
              const vertical = r.a[0] === r.b[0];
              return (
                <g key={r.id} {...on(id)}>
                  <line x1={r.a[0]} y1={r.a[1]} x2={r.b[0]} y2={r.b[1]} stroke="transparent" strokeWidth={7} />
                  <line
                    x1={r.a[0]} y1={r.a[1]} x2={r.b[0]} y2={r.b[1]}
                    stroke={hot(id) ? "#2f8fd8" : "#ffffff"} strokeOpacity={hot(id) ? 1 : 0.75}
                    strokeWidth={hot(id) ? 3.4 : 2.2} strokeLinecap="round" strokeDasharray={hot(id) ? undefined : "3 2.2"}
                  />
                  <text
                    x={vertical ? r.a[0] : (r.a[0] + r.b[0]) / 2}
                    y={vertical ? 0 : r.a[1] + 1.2}
                    fontSize={2.8}
                    textAnchor="middle"
                    fill={hot(id) ? "#1d5f99" : "#6b5d55"}
                    transform={vertical ? `rotate(-90 ${r.a[0] + 1} 0)` : undefined}
                    style={{ pointerEvents: "none", fontWeight: 600 }}
                  >
                    {r.name}
                  </text>
                </g>
              );
            })}

            {/* villas */}
            {SLOTS.map((s) => {
              const id = `villa-${s.id}`;
              const base = s.type === "bluebell" ? "#2f8fd8" : "#f29ac0";
              return (
                <g key={s.id} {...on(id)}>
                  <rect {...slotRect(s)} fill={hot(id) ? "#d92c66" : base} rx={0.6} />
                  <text
                    x={s.x}
                    y={s.z + 1}
                    fontSize={2.3}
                    textAnchor="middle"
                    fill="#fff"
                    style={{ pointerEvents: "none", fontWeight: 600 }}
                  >
                    {s.id}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
          <p className="font-semibold">{describe(hover)}</p>
          <div className="flex items-center gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5"><i className="block h-3 w-3 rounded-sm bg-bluebell" /> Bluebell · 5 BHK</span>
            <span className="flex items-center gap-1.5"><i className="block h-3 w-3 rounded-sm bg-carnation" /> Carnation · 4 BHK</span>
            <span className="flex items-center gap-1.5"><i className="block h-0.5 w-4 bg-white ring-1 ring-line" /> Roads</span>
          </div>
        </div>

        {/* list fallback for small screens / keyboard */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <p className="eyebrow text-muted">Roads</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ROADS.map((r) => (
                <button
                  key={r.id}
                  onClick={() => onPick(`road-${r.id}`)}
                  className={`rounded-full border px-3 py-1.5 text-sm transition ${
                    current === `road-${r.id}` ? "border-bluebell bg-bluebell text-white" : "border-line bg-white hover:border-bluebell"
                  }`}
                >
                  {r.name}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="eyebrow text-muted">Villas</p>
            <div className="mt-2 flex max-h-40 flex-wrap gap-1.5 overflow-y-auto">
              {[...SLOTS]
                .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }))
                .map((s) => (
                  <button
                    key={s.id}
                    onClick={() => onPick(`villa-${s.id}`)}
                    title={`Villa ${s.id} · ${VILLA_INFO[s.type].name}`}
                    className={`min-w-11 rounded-lg px-2 py-1 text-xs font-semibold text-white transition hover:scale-105 ${
                      current === `villa-${s.id}` ? "bg-bloom" : s.type === "bluebell" ? "bg-bluebell" : "bg-carnation"
                    }`}
                  >
                    {s.id}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
