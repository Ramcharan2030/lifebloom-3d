"use client";

import { useState } from "react";
import { JOURNEYS, plotById } from "@/data/explore";
import { CtaBar, LeadModal } from "@/components/film/Sections";
import { Journey } from "./Journey";
import { useBrand } from "./ExploreHome";

export function JourneyPage({ plotId }: { plotId?: string }) {
  useBrand();
  const [lead, setLead] = useState<string | null>(null);
  const plot = plotId ? plotById(plotId) : undefined;
  const journey = plot ? JOURNEYS[plot.type as "bluebell" | "carnation"] ?? JOURNEYS.bluebell : JOURNEYS.clubhouse;
  return (
    <div className="film mini min-h-screen">
      <Journey journey={journey} plot={plot} />
      <CtaBar onLead={setLead} />
      {lead && <LeadModal cta={lead} onClose={() => setLead(null)} />}
    </div>
  );
}
