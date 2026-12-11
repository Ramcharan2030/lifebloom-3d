// Builds / refreshes media/manifest.json: every asset the film needs, its prompt and status.
// Existing entries keep their status, attempts and jobId, so a restart continues where it stopped.
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const cfg = JSON.parse(readFileSync("project.config.json", "utf8"));
const path = "media/manifest.json";
const old = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : { assets: [] };
const prev = new Map(old.assets.map((a) => [a.id, a]));

const ANCHOR = `Photorealistic architectural visualization, ${cfg.style.architecture}, ${cfg.style.materials}, ${cfg.style.landscape}, golden hour light, shot on 35mm, natural realistic light, high detail, editorial luxury real-estate photography. No people, no text, no logos, no watermarks.`;
const SCENE = {
  "01-aerial": `High drone view of a ${cfg.siteArea} gated villa community, rows of G+2 villas with red-brick and white facades along tree-lined internal roads, central clubhouse with pool, green parks, soft city haze on horizon`,
  "02-villa-front": "Eye-level front view of a single G+2 villa matching the reference: red brick ground floor, warm white upper floors, arched windows, glass balcony, teak main door, flowering bougainvillea, paved driveway",
  "03-foyer": "Interior entrance foyer, double-height, the teak main door open behind the camera's view, warm ambient lighting",
  "04-living": "Ground-floor living and dining, imported white marble floor, floor-to-ceiling glass sliding doors opening to a private backyard",
  "05-backyard": "Private backyard lawn with timber deck seating, seen from just outside the living-room glass doors, villa facade behind",
  "06-lift": "Modern private home lift with open doors, wood and brushed-brass interior, inside a villa hallway",
  "07-bedroom": "First-floor master bedroom with balcony doors open, laminate wood floor, calm neutral palette",
  "08-skylight": "Second-floor family lounge under a large skylight, soft daylight pouring down",
  "09-skydeck": "Rooftop terrace skydeck with lounge seating under a timber pergola, planters and lanterns, glass railing, view over neighbouring villa rooftops and trees",
  "10-clubhouse": "Clubhouse building exterior matching the reference: white and timber facade with a round tower, brick arches, swimming pool beside it, landscaped garden",
};
// official renders used as references (and as interim stills until the AI keyframe is approved)
const REFS = {
  "01-aerial": ["public/media/source/community.webp", "public/media/source/masterplan.webp"],
  "02-villa-front": ["public/media/source/hero.webp"],
  "05-backyard": ["public/media/source/backyard.webp", "public/media/source/hero.webp"],
  "09-skydeck": ["public/media/source/skydeck.webp"],
  "10-clubhouse": ["public/media/source/clubhouse.webp"],
};
const TOD = {
  morning: "early morning around 7 AM, soft low sunlight from the left, light mist, pale blue and peach sky, cool fresh tones, long soft shadows",
  sunset: "golden hour around 5:30 PM, warm low sun near the horizon, orange and pink sky, long warm shadows, facade glowing warm",
  bluehour: "blue hour around 6:45 PM, deep blue twilight sky, interior and garden lights just switched on, warm windows against a cool exterior",
  night: "night around 9 PM, dark sky with a few stars, all interior lights, garden lights, pathway and pool lights on, warm glowing windows, cozy luxury atmosphere",
};
const EDIT = "Keep the exact same camera angle, framing, composition, architecture, furniture, materials and landscaping. Do not add or remove any objects. Change ONLY the lighting, sky and light sources to: ";
const MOVE = {
  "01-02": "Drone descends from the high aerial view and glides down along the internal road, settling at eye level in front of the villa",
  "02-01": "Camera rises smoothly from the villa front up into a high aerial view of the community",
  "02-03": "Slow dolly forward toward the main door, the door swings open, camera passes into the foyer",
  "03-04": "Steady walk forward from the foyer into the living and dining space",
  "04-05": "Glide forward through the open glass doors out onto the backyard lawn",
  "04-06": "Smooth turn and push in toward the private lift, the doors open",
  "06-07": "Lift doors close, a gentle sense of rising, the doors open onto the first-floor bedroom",
  "06-08": "Lift doors close, a gentle rise, the doors open onto the second-floor skylight lounge",
  "08-09": "Camera tilts up toward the skylight then rises and moves out onto the rooftop skydeck",
  "01-10": "Drone flies low over the villa rooftops toward the clubhouse and its pool",
};
const VBASE = "Smooth continuous cinematic camera move, constant slow speed, no cuts, completely stable architecture, no warping or morphing, no people, no text. ";

const keep = (a) => {
  const p = prev.get(a.id);
  return p ? { ...a, status: p.status, attempts: p.attempts ?? 0, jobId: p.jobId ?? null, model: p.model ?? a.model, note: p.note ?? a.note } : a;
};
const assets = [];
for (const s of cfg.scenes) {
  const interim = existsSync(`public/media/scenes/${s.id}.webp`) && REFS[s.id];
  assets.push(keep({
    id: s.id, kind: "keyframe", status: "todo", file: `public/media/scenes/${s.id}.webp`,
    model: "nano_banana_pro (stills, with reference images)", prompt: `${ANCHOR} ${SCENE[s.id]}`,
    inputs: REFS[s.id] ?? ["public/media/scenes/02-villa-front.webp (style anchor)"], attempts: 0, jobId: null,
    note: interim ? "interim: official render cropped to 16:9 is live until an AI keyframe is approved" : "placeholder gradient is live",
  }));
  if (s.timeOfDay)
    for (const [t, suf] of Object.entries(TOD))
      assets.push(keep({
        id: `${s.id}-${t}`, kind: "variant", status: "todo", file: `public/media/scenes/${s.id}-${t}.webp`,
        model: "image edit (same keyframe as input)", prompt: EDIT + suf, inputs: [`public/media/scenes/${s.id}.webp`], attempts: 0, jobId: null,
      }));
}
for (const e of cfg.transitions)
  assets.push(keep({
    id: `clip-${e}`, kind: "transition", status: "todo", file: `media/raw/${e}.mp4`,
    model: "seedance_2_5 omni_reference (start_image + end_image), 1080p, 5s, no audio", prompt: VBASE + MOVE[e],
    inputs: e.split("-").map((p) => `public/media/scenes/${cfg.scenes.find((s) => s.id.startsWith(p)).id}.webp`), attempts: 0, jobId: null,
  }));
for (const f of ["community", "hero", "backyard", "skydeck", "clubhouse", "floral", "masterplan", "plan-carnation", "plan-bluebell", "location-map", "metro", "schools", "nvt-logo"])
  assets.push(keep({ id: `source-${f}`, kind: "source", status: "approved", file: `public/media/source/${f}.webp`, source: cfg.source.website }));

writeFileSync(path, JSON.stringify({ updated: new Date().toISOString(), caps: cfg.automation, assets }, null, 1) + "\n");
const count = (k, st) => assets.filter((a) => a.kind === k && (!st || a.status === st)).length;
console.log(`manifest: ${count("keyframe")} keyframes, ${count("variant")} variants, ${count("transition")} clips, ${count("source")} sources`);
