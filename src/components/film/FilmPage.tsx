"use client";

import { useEffect, useState } from "react";
import { project } from "@/data/project";
import { setMediaSet, type MediaSet } from "@/data/scenes";
import { SceneEngine } from "./SceneEngine";
import { MasterPlan } from "./MasterPlan";
import { Amenities, CtaBar, FilmFooter, FilmNav, FloorPlans, LeadModal, Location, Overview } from "./Sections";
import { BASE } from "@/data/base";

export function FilmPage({ set = "main" }: { set?: MediaSet }) {
  // switch media before anything below renders (scenes.ts exports live bindings)
  setMediaSet(set);
  const [lead, setLead] = useState<string | null>(null);
  useEffect(() => {
    const r = document.documentElement.style;
    const b = project.brand;
    r.setProperty("--f-bg", b.bg);
    r.setProperty("--f-surface", b.surface);
    r.setProperty("--f-text", b.text);
    r.setProperty("--f-muted", b.muted);
    r.setProperty("--f-accent", b.accent);
    if (b.floralAccent) r.setProperty("--f-floral", b.floralAccent);
    document.body.style.background = b.bg;
  }, []);
  return (
    <div className={`film min-h-screen ${set === "proto" ? "proto" : ""}`}>
      {set === "proto" && (
        <div className="fixed inset-x-0 top-0 z-50 bg-f-accent px-4 py-1.5 text-center text-xs font-medium text-f-bg">
          <span className="sm:hidden">Prototype · 3D drafts of every view and move.</span>
          <span className="hidden sm:inline">
            Prototype · every image and camera move here is a draft rendered from the 3D model, to check framing and flow before the
            photoreal versions are made.
          </span>{" "}
          {/* full page load on purpose: the media set is module state */}
          {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
          <a href={`${BASE}/`} className="underline underline-offset-2">See the current site</a>
        </div>
      )}
      <FilmNav onLead={setLead} />
      <main>
        <SceneEngine />
        <Overview />
        <MasterPlan />
        <FloorPlans onLead={setLead} />
        <Amenities />
        <Location />
      </main>
      <FilmFooter />
      <CtaBar onLead={setLead} />
      {lead && <LeadModal cta={lead} onClose={() => setLead(null)} />}
    </div>
  );
}
