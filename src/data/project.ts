// Typed access to project.config.json. Every project fact on the site comes from here.
import raw from "../../project.config.json";

export type SceneConfig = {
  id: string;
  label: string;
  timeOfDay: boolean;
  timelapse?: boolean;
  floor?: string;
};

export type Configuration = {
  id: string;
  name: string;
  bhk: number;
  builtUpSqft: number;
  plot: string;
  landSqft: number;
  facing: string[];
  floors: string[];
};

type Verifiable = { verify?: boolean };

export type ProjectConfig = {
  projectName: string;
  tagline: string;
  projectType: "villas" | "tower";
  developer: { name: string; logo?: string };
  source?: { website?: string };
  status?: string;
  siteArea?: string;
  phases: { id: string; name: string; acres: number; villas: number }[];
  inventory: { totalVillas: number; note?: string } & Verifiable;
  configurations: Configuration[];
  pricing: ({ show: boolean } & Verifiable & Record<string, unknown>);
  rera: { number: string } & Verifiable;
  villaFeatures: string[];
  amenities: Record<string, string[]>;
  location: { address: string; points: { name: string; distance: string }[] };
  style: Record<string, string>;
  brand: { bg: string; surface: string; text: string; muted: string; accent: string; floralAccent?: string };
  copy: { heroTitle: string; heroSub: string; timeOfDayTitle?: string; disclaimer: string };
  defaultTime: "morning" | "sunset" | "bluehour" | "night";
  sun: { sunrise: string; sunset: string };
  scenes: SceneConfig[];
  transitions: string[];
  ctas: string[];
  leads: { enabled: boolean };
  automation?: Record<string, unknown>;
};

export const project = raw as unknown as ProjectConfig;

/** A field marked verify:true must not be rendered until someone has confirmed it. */
export const isVerified = (v: Verifiable | undefined) => !!v && v.verify === false;

/** "6:15 pm" -> minutes after midnight */
export function parseClock(t: string): number {
  const m = /(\d{1,2}):(\d{2})\s*(am|pm)/i.exec(t);
  if (!m) return 18 * 60;
  let h = Number(m[1]) % 12;
  if (m[3].toLowerCase() === "pm") h += 12;
  return h * 60 + Number(m[2]);
}

export const SUNRISE = parseClock(project.sun.sunrise);
export const SUNSET = parseClock(project.sun.sunset);

/** Developer logo: config path, served from /public/media/source. */
export const logoSrc = project.developer.logo
  ? "/" + project.developer.logo.replace(/^\/?(public\/)?/, "").replace(/^media\//, "media/").replace(/\.png$/, ".webp")
  : null;
