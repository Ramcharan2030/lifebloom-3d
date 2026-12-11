"use client";

// Draw plot polygons on the master plan. Click to add points, Enter to close a plot.
// Coordinates are % of the image, so they stay responsive. Export downloads plots.json.
import { useEffect, useRef, useState } from "react";
import initial from "@/data/plots.json";
import { project } from "@/data/project";

type Plot = { id: string; type: string; phase: string; facing: string; status: string; points: [number, number][] };
type Doc = { image: string; width: number; height: number; plots: Plot[] };

export function PlotEditor() {
  const [doc, setDoc] = useState<Doc>(initial as unknown as Doc);
  const [draft, setDraft] = useState<[number, number][]>([]);
  const [sel, setSel] = useState<number | null>(null);
  const img = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === "INPUT") return;
      if (e.key === "Enter" && draft.length >= 3) {
        const n = doc.plots.length;
        const p: Plot = { id: `P${n + 1}`, type: project.configurations[0].id, phase: project.phases[0].id, facing: "", status: "available", points: draft };
        setDoc((d) => ({ ...d, plots: [...d.plots, p] }));
        setDraft([]);
        setSel(n);
      }
      if (e.key === "Escape") setDraft([]);
      if (e.key === "Backspace") setDraft((d) => d.slice(0, -1));
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [draft, doc.plots.length]);

  const add = (e: React.MouseEvent) => {
    const r = img.current!.getBoundingClientRect();
    const x = +(((e.clientX - r.left) / r.width) * 100).toFixed(3);
    const y = +(((e.clientY - r.top) / r.height) * 100).toFixed(3);
    setDraft((d) => [...d, [x, y]]);
  };
  const upd = (i: number, patch: Partial<Plot>) => setDoc((d) => ({ ...d, plots: d.plots.map((p, j) => (j === i ? { ...p, ...patch } : p)) }));
  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ ...doc, generated: false }, null, 1)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "plots.json";
    a.click();
  };
  const importJson = async (f: File) => setDoc(JSON.parse(await f.text()));
  const p = sel != null ? doc.plots[sel] : null;

  return (
    <div className="grid min-h-screen grid-cols-[1fr_340px] gap-4 bg-neutral-900 p-4 text-sm text-neutral-100">
      <div>
        <p className="mb-2 text-neutral-400">Click to add points · Enter closes the plot · Backspace removes the last point · Esc cancels</p>
        <div ref={img} className="relative cursor-crosshair select-none" onClick={add}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={doc.image} alt="master plan" className="w-full" draggable={false} />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full">
            {doc.plots.map((q, i) => (
              <polygon
                key={i}
                points={q.points.map((x) => x.join(",")).join(" ")}
                vectorEffect="non-scaling-stroke"
                fill={i === sel ? "rgba(200,169,106,.45)" : "rgba(200,169,106,.12)"}
                stroke={i === sel ? "#c8a96a" : "#fff"}
                strokeWidth={1}
                onClick={(e) => {
                  e.stopPropagation();
                  setSel(i);
                }}
              />
            ))}
            {draft.length > 0 && <polyline points={draft.map((x) => x.join(",")).join(" ")} fill="none" stroke="#f0a" strokeWidth={1.5} vectorEffect="non-scaling-stroke" />}
          </svg>
        </div>
      </div>
      <aside className="flex flex-col gap-3">
        <div className="flex gap-2">
          <button onClick={exportJson} className="rounded bg-amber-600 px-3 py-2">Export plots.json</button>
          <button onClick={() => file.current?.click()} className="rounded bg-neutral-700 px-3 py-2">Import</button>
          <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files?.[0] && importJson(e.target.files[0])} />
        </div>
        {p && sel != null && (
          <div className="flex flex-col gap-2 rounded border border-neutral-700 p-3">
            {(["id", "facing"] as const).map((k) => (
              <label key={k} className="flex items-center gap-2">
                <span className="w-16 text-neutral-400">{k}</span>
                <input value={p[k]} onChange={(e) => upd(sel, { [k]: e.target.value })} className="flex-1 rounded bg-neutral-800 px-2 py-1" />
              </label>
            ))}
            <label className="flex items-center gap-2">
              <span className="w-16 text-neutral-400">type</span>
              <select value={p.type} onChange={(e) => upd(sel, { type: e.target.value })} className="flex-1 rounded bg-neutral-800 px-2 py-1">
                {project.configurations.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span className="w-16 text-neutral-400">phase</span>
              <select value={p.phase} onChange={(e) => upd(sel, { phase: e.target.value })} className="flex-1 rounded bg-neutral-800 px-2 py-1">
                {project.phases.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </label>
            <label className="flex items-center gap-2">
              <span className="w-16 text-neutral-400">status</span>
              <select value={p.status} onChange={(e) => upd(sel, { status: e.target.value })} className="flex-1 rounded bg-neutral-800 px-2 py-1">
                {["available", "sold", "blocked"].map((s) => <option key={s}>{s}</option>)}
              </select>
            </label>
            <button
              onClick={() => {
                setDoc((d) => ({ ...d, plots: d.plots.filter((_, j) => j !== sel) }));
                setSel(null);
              }}
              className="rounded bg-red-800 px-3 py-1.5"
            >
              Delete plot
            </button>
          </div>
        )}
        <ul className="max-h-[60vh] overflow-auto">
          {doc.plots.map((q, i) => (
            <li key={i}>
              <button onClick={() => setSel(i)} className={`w-full px-2 py-1 text-left ${i === sel ? "bg-amber-700/40" : "hover:bg-neutral-800"}`}>
                {q.id} · {q.type} · {q.status}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
