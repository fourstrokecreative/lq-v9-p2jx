# LIQUIID site-v9 image and 3D licences

All media below is for the noindex design preview only. Swap for Seb's own photography before launch. Nothing here is a 3D model: the WebGL hero is real photography, depth maps, a cap-lamp shader and a GPU dust field. No GLB files are used.

## New hero plates (WebGL + fallback)

| File | Use | Source | Creator | Licence | Notes |
|---|---|---|---|---|---|
| `assets/img/gl/heading.webp` | Cap-lamp hero, plate A (colour, Pit Green grade) | [Pexels 32594486](https://www.pexels.com/photo/32594486/) | Manuel Garcia | [Pexels Licence](https://www.pexels.com/license/) (free to use, no attribution required) | Engineer / tradesperson in an underground mine heading. Source metadata mentions Topaz Gigapixel AI 7.0.1 as an upscaler; the photograph is a real mine interior, not a generated scene. Graded for LIQUIID (hi-vis vest and yellow rails kept). Cropped slightly from the top. Raw: `/workspace/liquiid/stock/raw/32594486.jpg`. |
| `assets/img/gl/heading-depth.webp` | Depth map for plate A | Derived from 32594486 | Depth-Anything V2 Small (Li et al.), run locally | Output is a derivative of the Pexels photo; model used only to process, not shipped | White = near, black = far. |
| `assets/img/gl/heading-fallback.webp` | First-paint / no-WebGL still | Same as heading | Manuel Garcia | Pexels Licence | Slightly lifted grade so the still reads without the lamp. |
| `assets/img/gl/knock.webp` | Knock-off hero, plate B | [Pexels 10202856](https://www.pexels.com/photo/10202856/) | This Viktọ | Pexels Licence | Already used on the v7/v8 hero (crew on steel). Known compromise: construction, not a mine. Kept as the "light comes up" plate. Raw: `/workspace/liquiid/stock/raw/10202856.jpg`. |
| `assets/img/gl/knock-depth.webp` | Depth map for plate B | Derived from 10202856 | Depth-Anything V2 Small, run locally | Derivative of the Pexels photo | White = near. |

## Optional plate, prepared but not loaded in the hero

Kept on disk in case we want a mid-scroll "deeper heading" later. Not referenced by the live pages, so it is not shipped to first-time visitors.

| File | Source | Creator | Licence | Notes |
|---|---|---|---|---|
| `assets/img/gl/deeper.webp` and `deeper-depth.webp` | [Pixabay 492412](https://pixabay.com/photos/mine-open-pit-mining-492412/) | nitli | [Pixabay Content Licence](https://pixabay.com/service/license-summary/) (free for commercial use) | Timbered underground heading. Max size obtained was 1280×960, so it was left out of the live hero to keep the opening sharp. |

## Existing site photographs (unchanged from v7/v8)

See `PLACEHOLDERS.md` for the full table. All are Pexels Licence, graded to Pit Green. First swap should still be the construction hero (10202856) once Seb has a crew / knock-off photograph.

## 3D models

None. No GLB, no primitive meshes of people or plant.
