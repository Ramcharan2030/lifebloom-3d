"use client";

import { useEffect, useState } from "react";
import { project } from "@/data/project";
import { SceneEngine } from "./SceneEngine";
import { MasterPlan } from "./MasterPlan";
import { Amenities, CtaBar, FilmFooter, FilmNav, FloorPlans, LeadModal, Location, Overview } from "./Sections";

export function FilmPage() {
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
    <div className="film min-h-screen">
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
