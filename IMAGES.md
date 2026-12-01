# LIQUIID site-v9 image and 3D licences

All media below is for the noindex design preview only. Swap for Seb's own photography before launch. Nothing here is a 3D model: the WebGL heroes are real photography, depth maps, a cap-lamp / blueprint / strata shader and a GPU dust field. No GLB files are used. Photographer names are recorded here only; they are not shown on the pages.

## Home hero plates (WebGL + fallback)

| File | Use | Source | Creator | Licence | Notes |
|---|---|---|---|---|---|
| `assets/img/gl/heading.webp` | Home cap-lamp hero, plate A (colour, Pit Green grade) | [Pexels 32594486](https://www.pexels.com/photo/32594486/) | Manuel Garcia | [Pexels Licence](https://www.pexels.com/license/) (free to use, no attribution required) | Engineer / tradesperson in an underground mine heading. Source metadata mentions Topaz Gigapixel AI 7.0.1 as an upscaler; the photograph is a real mine interior, not a generated scene. Graded for LIQUIID (hi-vis vest and yellow rails kept). Cropped slightly from the top. Raw: `/workspace/liquiid/stock/raw/32594486.jpg`. |
| `assets/img/gl/heading-depth.webp` | Depth map for plate A | Derived from 32594486 | Depth-Anything V2 Small (Li et al.), run locally | Output is a derivative of the Pexels photo; model used only to process, not shipped | White = near, black = far. |
| `assets/img/gl/heading-fallback.webp` | First-paint / no-WebGL still | Same as heading | Manuel Garcia | Pexels Licence | Slightly lifted grade so the still reads without the lamp. |
| `assets/img/gl/knock.webp` | Home knock-off hero, plate B | [Pexels 10202856](https://www.pexels.com/photo/10202856/) | This Viktọ | Pexels Licence | Already used on the v7/v8 hero (crew on steel). Known compromise: construction, not a mine. Kept as the "light comes up" plate. Raw: `/workspace/liquiid/stock/raw/10202856.jpg`. |
| `assets/img/gl/knock-depth.webp` | Depth map for plate B | Derived from 10202856 | Depth-Anything V2 Small, run locally | Derivative of the Pexels photo | White = near. |

## Inner-page hero plates

| File | Use | Source | Creator | Licence | Notes |
|---|---|---|---|---|---|
| `assets/img/gl/about.webp`, `about-depth.webp`, `about-fallback.webp` | About hero (strata mode) | [Pexels 13224682](https://www.pexels.com/photo/13224682/) | Artem Makarov | Pexels Licence | “View of Open Pit Mine on Sunny Day.” Dark Pit Green grade. Depth map from Depth-Anything V2 Small, local, model not shipped. |
| `assets/img/gl/need.webp`, `need-depth.webp`, `need-fallback.webp` | Need workers hero (lamp mode, ambient 0.34) | [Pexels 29506757](https://www.pexels.com/photo/29506757/) | Deyler Rivera Segura | Pexels Licence | Haul truck, loader and water cart on an open-cut floor. Ink / Pit Green grade. |
| `assets/img/gl/find.webp`, `find-depth.webp`, `find-fallback.webp` | Find work hero (lamp mode) | [Pexels 37554328](https://www.pexels.com/photo/37554328/) | amir selfish | Pexels Licence | Industrial welder with sparks. |
| `assets/img/gl/trade.webp`, `trade-depth.webp`, `trade-fallback.webp` | Trade labour hero (blueprint mode) and Privacy hero (strata mode, same plate) | [Pexels 5505971](https://www.pexels.com/photo/5505971/) | Mike van Schoonderwalt | Pexels Licence | Open-cut benches and a bucket-wheel excavator. Resized to 1600px, quality 74. Privacy reuses this plate in a different shader mode so the two pages do not feel identical. |
| `assets/img/gl/trade-lines.webp` | Blueprint line-work mask for Trade labour | Derived from 5505971 | Canny edges + survey grid + section line, tinted in the shader | Derivative of the Pexels photo | Single-channel mask (~164 KB). Hi-vis tint is applied in the shader, not baked into the file. |
| `assets/img/gl/deeper.webp`, `deeper-depth.webp`, `deeper-fallback.webp` | 404 hero (lamp mode) | [Pixabay 492412](https://pixabay.com/photos/mine-open-pit-mining-492412/) | nitli | [Pixabay Content Licence](https://pixabay.com/service/license-summary/) | Timbered underground heading. Max size obtained was 1280×960, so the plate is softer than the 2000px heroes. Fallback is a copy of `deeper.webp`. |

## Texture

| File | Use | Source | Licence | Notes |
|---|---|---|---|---|
| `assets/img/grain.png` | Site-wide film-grain overlay (`.grain-overlay`, opacity ~0.045) | Generated 256×256 mono noise | Original, no third-party licence | Not a photograph. Kept subtle; not tiled onto form or legal copy panels. |

## Existing site photographs (unchanged from v7/v8)

See `PLACEHOLDERS.md` for the full table. All are Pexels Licence, graded to Pit Green. Used in the film strip, rails, asides and story sections. No on-page photographer credits or “stock photo” captions.

First swap should still be the construction knock-off plate (10202856) once Seb has a crew / knock-off photograph. The shared Trade / Privacy plate (5505971) is the next candidate if Seb has an open-cut or survey drawing of his own.

## 3D models

None. No GLB, no primitive meshes of people or plant.
