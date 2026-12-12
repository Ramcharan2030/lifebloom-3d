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

## Prototype film from the 3D model (no Higgsfield credits)
- `/prototype` = the same cinematic site, but every still and transition is rendered from the existing 3D model
  (`/capture` page + `scripts/render-proto.mjs`, headless Chromium on the GPU, ~10 fps). Media in `public/media/proto/`.
- 10 stills (1920×1080 webp) + 10 clips (1280×720 H.264, 4–7 s, ~15 MB total). Camera paths in `src/components/proto/shots.ts`.
- `scenes.ts` now has media sets (`main` / `proto`, `setMediaSet`); proto hotspots in `scene-meta-proto.json`.
- Labelled "3D draft" + a top banner; `noindex`.
- Fix found while testing: a click during a clip's fade-out could clear the *next* clip and lock the tour. Clip end is now
  per-clip, and a stall timeout (duration + 4 s) guarantees the tour never locks.
- Re-render: `npm run dev` (port 3210), then `node scripts/render-proto.mjs all` (or `stills`/`clips` + ids).

## Scroll-driven explorer (Higgsfield) — now the home page
- `/` = photoreal aerial map (Higgsfield edit of the master plan, so plot polygons line up) with Day/Sunset/Night;
  all 62 plots clickable (Bluebell/Carnation filter) + the clubhouse. Old film site moved to `/film`.
- `/villa/[plot]` = scroll journey for that plot's type: map zoom onto the plot → drone descent → front → entrance →
  living → backyard → lift → master suite → skylight lounge → sky deck. Carnation has its own front + entrance move;
  interiors are shared and labelled as representative.
- `/clubhouse` = map → drone to club → pool → gym → co-working → terrace.
- Media: 48 stills (16 places × day/sunset/night, GPT Image 2.6 edits) + 14 Seedance 2.5 moves (720p, 5 s, start+end
  frame), scrub-encoded (`-g 4`) in `public/media/explore`. Raw downloads in `media/raw` (gitignored).
  `scripts/hf-fetch.mjs` downloads + installs results; `src/data/explore.ts` falls back to 3D drafts if a file is missing.
- Credits: 592 of 1000 used (408 left).

## Round 2 — smooth scroll, community walk, minimap
- **Smoothness:** moves are now frame sequences (`public/media/explore/frames`, 20 fps WebP, built by
  `scripts/make-frames.mjs`) drawn on a canvas, with the scroll position eased. Video seeking is gone.
- **Furniture no longer swaps:** the view rests on the move's own last frame. The front-door move and the
  hallway-to-living move began in different hallways; they are now joined at the doorway (`front-living`,
  `cfront-living`), so one hallway runs from the door to the living room. Sunset/night real stills fade in only while resting.
- **Home = community walk:** aerial over the villas → stop at the entry gate & security kiosk ("Scroll to enter")
  → through the gate to the clubhouse → pool → central park (stop: choose Carnation or Bluebell) → villa front → rooms.
  Gate and park views were made from the developer's official renders (community.webp, floral.webp).
- **Minimap** (bottom right, after the gate): click to enlarge; click a place to dissolve straight there
  (same page, or `/clubhouse?at=gym` etc.).
- Interiors follow the layout readable in the (blurred) published plan and are labelled as indicative.
- Credits this round: 187 (5 moves + 6 stills); 221 left.

## Round 3 — real time-of-day, sharp stops, villa map, distinct 4/5 BHK interiors

Feedback: ghosted doorway transition; night/sunset looked like a dark "shadow"; garden/villa/club blurry;
map flow should be entrance → garden → pick any villa; 4 BHK and 5 BHK interiors were identical.

- **Engine (`Journey.tsx`)**: camera-move video plays only in Day. Sunset/Night use the real
  sunset/night photos for every place with a soft zoom-dissolve between them (no CSS darkening, no tint).
  Whenever you stop, the full-resolution 1920px photo fades in over the 720p video frame, so rests are sharp.
  The selected time of day's photo loads first (eager, high priority).
- **Flow**: the home walk is aerial → gate (stop) → clubhouse → pool → central park → **Choose your villa**
  (full clickable plot map of all 62 villas → /villa/{id}). Branch buttons removed.
  The expanded minimap also has every villa clickable, plus the place dots.
- **Interiors**: no video inside the house any more (removes the front→living doorway join).
  Separate sets per type, 7 rooms each, generated from one living-room reference per type so
  finishes stay consistent: living, kitchen, private garden, ground-floor bedroom, first-floor family
  lounge, master suite, top floor & terrace.
  - Bluebell 5 BHK (`bb-*`): living along the left, walnut, grey-white marble, open timber stair + lift.
  - Carnation 4 BHK (`cn-*`): living with stair/lift core on the right, white oak, beige marble, sage
    kitchen, large front pergola terrace (from the plan).
  - Each room has day / sunset / night versions (edits of the day image, same camera and furniture).
- Credits: ~ 2 per image; this round ≈ 90 credits.

### Round 3b — video back everywhere (user: "I need the video")

Removing the video in round 3 was wrong; reverted and extended:
- Camera-move video plays in every time of day (lightly graded at sunset/night); the real photo
  for that time fades in when you stop.
- Home: gate → **garden plays by itself** (new `gate-park` drone shot, Seedance) once you scroll past
  the gate → pool → clubhouse (existing shots played in reverse) → a villa (`club-bfront`) →
  Choose your villa (all 62 clickable).
- Picking a villa (map, minimap) opens it and **flies in by itself**: map zoom + drone shot to its front door.
  Picking the clubhouse does the same with the clubhouse drone shot.
- Inside each villa, scrolling plays a walk-through video between every room
  (14 clips, `bb-*`/`cn-*`, Hailuo start/end-frame, each ending exactly on that room's photo).
- `make-frames.mjs` no longer builds the old ghosted front-living joins.
- Note: run `node scripts/media-index.mjs` after `make-frames.mjs` so new frames are picked up.
- Credits: 14 × 6 + 6 + 35 ≈ 125.
