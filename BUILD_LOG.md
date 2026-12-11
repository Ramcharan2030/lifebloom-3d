# Build log: A Life in Bloom cinematic site

Skill: `realestate-cinematic-site`. Config: `project.config.json` (copied from the client's file).

## Phase 0: what was gathered (2026-12-11)
Source: https://nvtvillassarjapur.com/nvt-codename-a-life-in-bloom/

- **Facts** come from the config; it agrees with the source page. Carnation is 4 BHK, 3,752 sq.ft, 32'×62', North-facing. Bluebell is 5 BHK, 4,432 sq.ft, 32'×74', East/West-facing. Both are G+2. The site is 10 acres in two phases (7 acres and 3 acres).
- **Flagged `verify: true`, so NOT shown on the site:**
  - pricing (`pricing.show: false` as well);
  - the RERA number;
  - the inventory count. The site shows "100*" with "to be confirmed", because the source page says 100 in one place and 104 in its FAQ.
- **Images in `public/media/source/`:** official renders (gate/community, villa street, backyard, skydeck at night, clubhouse, floral garden), the master plan, both floor plans, the location map, and the NVT logo (300px).
  - Each is recorded in `media/manifest.json` as `source`.
  - The floor plans are **published blurred by the developer**. The site shows them under a "Request the floor plans" overlay and does not pretend they are readable.
  - The site also hosts an "NVT Authorized Partner" badge. It was **not used**: the config names the developer as "NVT Quality Lifestyle", and the logo used is the plain NVT mark.

## Phase 1: site scaffold
- The home page (`/`) is the cinematic site. The earlier 3D walkthrough moved to **`/3d`** and is linked from the nav, footer, floor plans and villa scene.
- **Scene engine** (`src/components/film/SceneEngine.tsx`):
  - stills plus transition clips, hotspots, Back with a reverse clip or a 600 ms crossfade, and multi-hop travel through connected scenes;
  - URL hash per scene (`/#living`), arrow and Escape keys;
  - preloading of outgoing clips;
  - a Ken Burns crossfade whenever a clip is missing.
- **Time of day:** a glass panel at bottom-left with the clock, a 6 am to 10 pm slider, a sun/moon thumb and Morning/Sunset/Night buttons. The hero runs a morning-to-night cycle once, then hands control to the visitor. The chosen time persists across scenes.
  - With four variant stills present, they are blended by the spec's time ranges.
  - **Fallback when there are no variants yet:** the single daytime still is colour-graded by the clock (CSS filter plus sky/glow overlays). The skydeck render is already night, so it is excluded (`baseTime: "night"` in `src/data/scene-meta.json`).
- **Lift panel** (G/1/2), shown on interior scenes.
- **Master plan:**
  - a crop of the brochure master plan;
  - 62 plot polygons traced from it (`scripts/make-plots.mjs`, same layout as the 3D model);
  - hover tooltip, phase/type/status filters, 1×/1.6×/2.4× zoom, and tap-twice on touch screens.
  - Picking a plot flies to the villa front and offers "Walk this plot in 3D".
  - Only Phase 1 is traced, because the brochure shows Phase 2 as "future development". Plot status is illustrative.
- **Plot editor:** `/admin/plot-editor` (draw, edit, import, export `plots.json`).
- **Other sections:**
  - floor plans (tabs per configuration, specs, room links into scenes);
  - an amenities rail grouped by config category, with "Fly to the clubhouse";
  - a schematic location map with GSAP line draw-in (distances exactly as in the config);
  - a sticky CTA bar plus a lead modal with +91 validation.
  - `/api/lead` is a stub that only logs, because `leads.enabled` is false.
- **Footer:** developer, disclaimer, "All visuals are artist's impressions". RERA is hidden until verified.
- **Verified:**
  - `next build` is clean;
  - the flow was checked in the browser: hero → villa front → foyer → living → lift → skylight → skydeck, Back, the deep link `/#living`, and master plan → plot A5 → villa front;
  - lead validation and the thank-you state work, and the API logged the payload.

## Phase 2–4: Higgsfield (BLOCKED)
The Higgsfield connector in this session is **read-only**. It shows 1,000 credits on the Plus plan and lists models, but it has no tools to generate, edit or upload media. Generating needs the full Higgsfield connector: https://higgsfield.ai/mcp?tab=claude

Model plan, for when it is connected:
- **Stills:** Nano Banana Pro, with the official renders as reference images.
- **Lighting variants:** image edit with the approved keyframe as input.
- **Transitions:** Seedance 2.5 `omni_reference` with `start_image` and `end_image`, 1080p, 5 s, no audio. Cinema Studio Video 3.0 is the alternative.

Every prompt is already written into `media/manifest.json`: 10 keyframes, 24 time-of-day variants and 10 clips. All are `todo`; caps are 3 attempts per asset and at most 20 clips.

**Interim visuals now live:**

| Scene | What is showing |
|---|---|
| 01 aerial | official gate/community render |
| 02 villa front | official villa street render |
| 05 backyard | official backyard render |
| 09 skydeck | official skydeck render (night) |
| 10 clubhouse | official clubhouse render |
| 03 foyer, 04 living, 06 lift, 07 bedroom, 08 skylight | dark gradient placeholder ("visual coming soon") |

- The official renders are cropped to 16:9 by `scripts/import-source-stills.mjs`.
- Every move currently uses the crossfade fallback, because no clips exist yet.
- The official renders contain people. The skill's AI keyframes must not, so the AI versions will replace them.

## Phase 5 (when clips exist)
Drop raw clips into `media/raw/` named `{from}-{to}.mp4`, then run `npm run encode`. This encodes to `public/media/transitions` (1080p + 720p + posters) and refreshes `src/data/media.json`. The site picks clips up automatically.

## Phase 6: deploy
Not deployed yet. `vercel.json` sets immutable caching for `/media`.
