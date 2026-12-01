# LIQUIID site-v9 work log

Times are Australia/Sydney (UTC+11).

## 1 Dec 2026, evening — home cap-lamp hero (already published)

Home opening rebuilt as photography + depth-shader cap-lamp after the primitive-box Three.js scene was rejected. Published to `fourstrokecreative/lq-v9-p2jx` as `57bc921`. Quality bar for every later page.

## 1–2 Dec 2026, overnight — remaining pages, texture, Revolve-adapted motion

Kyle: get as much done as possible, keep it awesome and clean, add some texture, take similarities from the Revolve site. Preview only: noindex kept, live WordPress and liquiid.com.au not touched.

### What shipped in this pass

- Shared WebGL system on every page (`hero-gl.js` modes: journey, lamp, blueprint, strata). Lazy Three.js, reduced-motion and save-data skip, rAF sleeps when the lamp is idle, pause offscreen.
- Signature heroes:
  - Home: existing cap-lamp journey (heading → knock-off).
  - About: strata over an open-cut pit (Pexels 13224682). Note: “Move across the benches.”
  - Trade labour: blueprint / survey-drawing lamp over open-cut benches (Pexels 5505971 + derived line mask).
  - Need workers: cap-lamp over haul truck / loader / water cart (Pexels 29506757, ambient 0.34).
  - Find work: cap-lamp over a welder and sparks (Pexels 37554328).
  - Privacy: strata on the same 5505971 plate, different mode and crop.
  - 404: cap-lamp in a timbered heading (Pixabay 492412).
- Multi-step, preview-only tag-out board forms on Need workers (The work / Roster and timing / Your details, “Hang the tag”) and Find work (You / Your trade / CV and consent, “Hang your tag”). Honeypot and client validation. Nothing is POSTed.
- Revolve-adapted, LIQUIID-coloured treatments: quiet film grain overlay (hi-vis stays #FFD100, not lime); grayscale-to-colour image reveals; in-view film-strip carousel (paused offscreen); pinned How-it-works wheel with flap numbers and a hi-vis arc; footer logo spin with a hi-vis glow.
- On-page photographer credits and “stock photo” captions removed. Credits live in `IMAGES.md` only.
- Pack copy kept. No em/en dashes introduced.

### Critique and fixes in this pass

1. Trade and 404 heroes were leaking raw `{btn(...)}` Python into the page (extra strings were not evaluated). Fixed by concatenating `btn()` results. CTAs now render.
2. Form and legal panels had raw `grain.png` tiled as an opaque background — copy and fields looked like TV static. Removed panel tiling; one quiet site-wide overlay remains (~0.045 opacity). `[hidden]` now beats `.btn { display: inline-flex }`, so Back / Hang the tag stay hidden until the right step.
3. About in lamp mode crushed a dark-graded pit to near black. Switched to strata, raised ambient to 0.48, reframed focus on the benches. 390 and 1440 now read as an open-cut floor with terraces; still moody, could be lifted further if Kyle wants more sky.
4. How-it-works ring was invisible on cream. Track stroke darkened. Footer hi-vis glow and ring strengthened.
5. Horizontal overflow sources at 390 (trades board flap letters, mining image zoom, footer type) clipped / type scaled. `html,body` already `overflow-x: clip`.

Screenshots: `/workspace/liquiid/review-2026-12-01/v9c/` (hero, mid, form, how, footer; 390 and 1440; p2 and p3 after fixes).

### Open decisions

- 1440 home: helmet still sits very close to the end of “coal.”
- Need workers lamp on a brighter pit (ambient 0.34) — fine in stills, worth a look on a real iPhone.
- Privacy and Trade share Pexels 5505971 (strata vs blueprint). Swap Privacy if Seb has another plate.
- 404 plate is 1280×960 and a little soft.
- Lab Lighthouse WebGL TBT is SwiftShader, not an iPhone result. Report both reduced-motion and WebGL.
- Whether to restore a mid-scroll timbered heading on Home (deeper.webp now used on 404).
- Knock-off plate (10202856) is still construction, not a mine.
- Some form chrome wording was slightly neutralized (“We will”, “is not”) to avoid quote-splice issues; pack consent text was kept.
- Who’s For–style cards are the existing who / look / rail treatments plus colour reveal, not a full Revolve card redesign.
- Film strip is a continuous GSAP `xPercent` loop with in-view play/pause, not discrete fades.

### Publish

Same repo, `fourstrokecreative/lq-v9-p2jx`, branch `main`. Built files only (no `_build/`, `serve.py`, or the local README). `.nojekyll`, `noindex, nofollow` and `robots.txt Disallow: /` kept.
