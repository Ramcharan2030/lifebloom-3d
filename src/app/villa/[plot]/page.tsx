import { notFound } from "next/navigation";
import { PLOTS, plotById } from "@/data/explore";
import { JourneyPage } from "@/components/explore/JourneyPage";

export function generateStaticParams() {
  return PLOTS.map((p) => ({ plot: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ plot: string }> }) {
  const { plot } = await params;
  return { title: `Plot ${plot} — explore your villa · A Life in Bloom` };
}

export default async function Page({ params }: { params: Promise<{ plot: string }> }) {
  const { plot } = await params;
  if (!plotById(plot)) notFound();
  return <JourneyPage plotId={plot} />;
}
