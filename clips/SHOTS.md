# Higgsfield shot list

Nine clips, one for each move between tour stops. Generate each as **image-to-video**
with a **start frame and an end frame**, 16:9, 5 seconds, no audio. Use the end frame of
one clip as the start frame of the next so the scroll feels like one continuous flight.

Save each result into this folder with the file name shown, then run `npm run frames`.

## Frames to use

- `refs/` holds a 16:9 still of every tour stop, exported from the 3D model. They give
  Higgsfield the correct layout and camera angle, but they are stylised, not photoreal.
- `../public/images/` holds the photoreal brochure renders.

Best result: first turn each `refs/` still into a photoreal still in Higgsfield
(image-to-image, using the brochure render named in the "Style reference" column as the
look to match), then use those photoreal stills as the start and end frames below.

Add this to every prompt:

> Photoreal architectural visualisation, luxury villa community in Bangalore, red exposed
> brick and cream plaster villas with grey pitched roofs, flowering bougainvillea, jacaranda
> and tabebuia trees, soft morning sunlight, smooth cinematic drone camera, no people
> walking toward camera, no text, no logos, no morphing, stable geometry.

| File to save | Start frame | End frame | Style reference | Camera move prompt |
|---|---|---|---|---|
| `00-aerial-to-gate.mp4` | `refs/00-aerial.jpg` | `refs/01-gateway.jpg` | `masterplan.webp` | Slow drone descent from high above the villa community down to the entry gateway on the main road. |
| `01-gate-to-club.mp4` | `refs/01-gateway.jpg` | `refs/02-clubhouse.jpg` | `clubhouse.webp` | Camera glides forward through the gateway, across the arrival plaza past the water feature, and rises to look down on the clubhouse and swimming pool. |
| `02-club-to-gardens.mp4` | `refs/02-clubhouse.jpg` | `refs/03-gardens.jpg` | `floral.webp` | Camera drifts over the swimming pool, turns and lowers into the central landscaped garden between two rows of villas. |
| `03-gardens-to-play.mp4` | `refs/03-gardens.jpg` | `refs/04-playscapes.jpg` | `community.webp` | Tracking shot along the garden walkway past flower beds, a gazebo and palm swings toward a children's play area and amphitheatre. |
| `04-play-to-villa.mp4` | `refs/04-playscapes.jpg` | `refs/05-villa-street.jpg` | `hero.webp` | Camera lowers to street level and pushes in toward the front of one three-storey brick villa. |
| `05-villa-to-ground.mp4` | `refs/05-villa-street.jpg` | `refs/06-ground-floor.jpg` | `backyard.webp` | Camera rises above the villa as the upper floors lift away, revealing the ground-floor living room, dining, kitchen and bedroom from above. |
| `06-ground-to-first.mp4` | `refs/06-ground-floor.jpg` | `refs/07-first-floor.jpg` | `hero.webp` | The first floor lowers back into place and the camera orbits to look down into its two bedrooms and family lounge. |
| `07-first-to-terrace.mp4` | `refs/07-first-floor.jpg` | `refs/08-terrace-floor.jpg` | `skydeck.webp` | The top floor settles into place and the roof lifts off, camera moving to face the private roof terrace with planters and seating. |
| `08-terrace-to-plan.mp4` | `refs/08-terrace-floor.jpg` | `refs/09-masterplan-top.jpg` | `masterplan.webp` | Camera lifts away from the villa and rises straight up until the whole community is seen from directly above. |
