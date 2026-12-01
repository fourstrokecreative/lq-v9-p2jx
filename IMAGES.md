# LIQUIID site-v9 image and 3D licences

All media below is for the noindex design preview only. Swap for Seb's own photography before launch. Nothing here is a 3D model: the WebGL heroes are real photography, depth maps, a cap-lamp / blueprint / strata shader and a GPU dust field. No GLB files are used. Photographer names are recorded here only; they are not shown on the pages.

## Home hero plates (WebGL + fallback)

| File | Use | Source | Creator | Licence | Notes |
|---|---|---|---|---|---|
| `assets/img/gl/heading.webp` | Home cap-lamp hero, plate A (Pit Green grade) | [Pexels 32594486](https://www.pexels.com/photo/32594486/) | Manuel Garcia | [Pexels Licence](https://www.pexels.com/license/) | Engineer / tradesperson in an underground mine heading. Source metadata mentions Topaz Gigapixel AI 7.0.1 as an upscaler; the photograph is a real mine interior, not a generated scene. Raw: `/workspace/liquiid/stock/raw/32594486.jpg`. |
| `assets/img/gl/heading-depth.webp` | Depth map for plate A | Derived from 32594486 | Depth-Anything V2 Small (Li et al.), run locally | Derivative of the Pexels photo; model not shipped | White = near, black = far. |
| `assets/img/gl/heading-fallback.webp` | First-paint / no-WebGL still | Same as heading | Manuel Garcia | Pexels Licence | Slightly lifted grade. |
| `assets/img/gl/knock.webp` | Home knock-off hero, plate B | [Pexels 10202856](https://www.pexels.com/photo/10202856/) | This Viktọ | Pexels Licence | Known compromise: construction crew on steel, not a mine. Kept after a hard hunt: every modern portal / crew alternative was either Trinity-branded (Pexels 35082153 / 35082155), artisanal or tourist heritage, or had no usable licence. Raw: `/workspace/liquiid/stock/raw/10202856.jpg`. |
| `assets/img/gl/knock-depth.webp` | Depth map for plate B | Derived from 10202856 | Depth-Anything V2 Small, local | Derivative of the Pexels photo | White = near. |

## Inner-page hero plates

| File | Use | Source | Creator | Licence | Notes |
|---|---|---|---|---|---|
| `assets/img/gl/about.webp`, `about-depth.webp`, `about-fallback.webp` | About hero (lamp mode) | [Pexels 29351659](https://www.pexels.com/photo/29351659/) | Sefa Tekin | Pexels Licence | “Dimly Lit Underground Tunnel with Wooden Beams.” Timbered heading with a boarded walkway and rails. 3280×4920 original. Replaced the earlier open-cut plate (Pexels 13224682). |
| `assets/img/gl/trade.webp`, `trade-depth.webp`, `trade-fallback.webp` | Trade labour hero (blueprint mode) | [Pexels 32990236](https://www.pexels.com/photo/32990236/) | Tomas Jesko (EXIF: Tomi Jesko) | Pexels Licence | Underground heading with timber and steel sets, cribbing and hanging lamps. 7952×5304 original. Replaced the earlier open-cut plate (Pexels 5505971). |
| `assets/img/gl/trade-lines.webp` | Blueprint line-work mask for Trade labour | Derived from 32990236 | Sobel edges + survey grid, tinted in the shader | Derivative of the Pexels photo | Single-channel mask. Hi-vis tint is applied in the shader. |
| `assets/img/gl/privacy.webp`, `privacy-depth.webp`, `privacy-fallback.webp` | Privacy hero (strata mode), own plate | [Pexels 32735970](https://www.pexels.com/photo/32735970/) | Maarten Ceulemans | Pexels Licence | “Historic Coal Mine Shaft in Maasmechelen, Belgium.” Headframe and winding tower. Not an open-cut pit, and no longer shared with Trade. |
| `assets/img/gl/need.webp`, `need-depth.webp`, `need-fallback.webp` | Need workers hero (lamp mode, ambient 0.34) | [Pexels 29506757](https://www.pexels.com/photo/29506757/) | Deyler Rivera Segura | Pexels Licence | Haul truck, loader and water cart on an open-cut floor. Kept: it still reads as mine plant, and the page copy covers open-cut and CHPP as well as underground. |
| `assets/img/gl/find.webp`, `find-depth.webp`, `find-fallback.webp` | Find work hero (lamp mode) | [Pexels 37554328](https://www.pexels.com/photo/37554328/) | amir selfish | Pexels Licence | Industrial welder with sparks. Maintenance workshop, not underground, but on-brief for trades work. |
| `assets/img/gl/deeper.webp`, `deeper-depth.webp`, `deeper-fallback.webp` | 404 hero (lamp mode) | [Pexels 18928150](https://www.pexels.com/photo/18928150/) | Oscar Sánchez | Pexels Licence | “Dark Tunnel Underground.” Rock-cut heading receding into the dark, 4486×2991. Replaced the softer 1280×960 Pixabay 492412 timbered heading. Known compromise: stacked crates along the left rib (storage tunnel, not a production heading). |

## Texture

| File | Use | Source | Licence | Notes |
|---|---|---|---|---|
| `assets/img/grain.png` | Site-wide film-grain overlay | Generated 256×256 mono noise | Original | Subtle. Not tiled onto form or legal copy panels. |

## Existing site photographs (unchanged from v7/v8)

See the local `PLACEHOLDERS.md` (not published on the preview). All are Pexels Licence, graded to Pit Green. Used in the film carousel, rails, asides, story sections and the two-ways-in cards. No on-page photographer credits.

## Hunt notes (not used)

Looked hard on Pexels, Unsplash and Pixabay for longwall, roof-bolting, bathhouse / knock-off crews and hi-vis-at-the-portal. Pixabay pages were Cloudflare-blocked from this environment, so those files could not be fetched even where a usable shot exists (for example Pixabay 3629670, a miner repairing machinery underground). Unsplash was 401 without a login. On Pexels, the Trinity Mining portal series (35082153, 35082155, 35082130) is a real working portal and crew but carries visible company branding. Other “miner” results were artisanal, tourist heritage, caving or urbex, or had no people in proper PPE. No licence-clean modern longwall or roof-bolting plate was found.

## 3D models

None. No GLB, no primitive meshes of people or plant.
