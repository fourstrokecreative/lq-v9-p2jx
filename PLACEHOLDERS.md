# LIQUIID site-v7: placeholders to confirm

> **26 Nov 2026 addendum (Business Email Manager):** Many copy/fact chips in this file are now answered in `/workspace/liquiid/copy/LIQUIID-WEBSITE-COPY-v1.md`. Location is no longer Mudgee only (established in Mudgee, office on the Central Coast). Trades, work types and the founder story are in, with publish holds on named sites, Zero LTI, charity names and the Bateau Bay street. Don't treat the old "To confirm" chips below as still all open without checking the updated plan.


Each item shows on the page as a dashed "To confirm" chip (class `.tbc`) or a labelled media plate (class `.slot`). Nothing below is published as fact until Seb or Kyle confirms it. Source: LIQUIID-WEBSITE-COPY-v1.md [CONFIRM WITH SEB] items.

## Copy and facts (To confirm chips)
1. Public email: keep liquiid.qms@gmail.com or move to a domain address. Facebook and @liquiid.qms links once live. (Footer, all pages)
2. OK to publish "since 2017" and "around 20 years". (Home, About)
3. The word "ticket" in the worker copy, or change to "trade". (Find work)
4. Wording on working safely, plus underground, surface or both, and which mining work. (Home, Trade labour)
5. Fixed plant, mobile plant, shutdowns or routine maintenance. Labour only, or contracting too. (Trade labour)
6. The exact trades LIQUIID supplies. Each one becomes a flip-board row and its own short page. (Home board, Trade labour)
7. The towns, regions and mine areas Seb works in. Nothing named yet. (Trade labour map)
8. Introductions when no role is open. (Find work)
9. Whether Seb personally replies to every enquiry. (Need workers)
10. Community line, and whether any clubs or groups are named, with their permission. (Home roots, About)
11. Seb pictured and named on the site. (About)
12. CV file types and size limit (built as PDF, DOC, DOCX up to 5 MB). (Find work)
13. CV handling matches how CVs will actually be stored. (Find work, Privacy)
14. Full privacy policy written or reviewed against the Australian Privacy Principles by Seb's adviser. (Privacy)
15. FAQ items 7 and 8 held back from the page and from FAQPage schema until confirmed.

## Stock photography (swap for Seb's own footage and photos)
All photos are from Pexels (Pexels License: free to use, no attribution required, credited here anyway). Raw files: /workspace/liquiid/stock/raw/<id>.jpg. Graded to Pit Green duotone with hi-vis kept lit in #FFD100 by _build/grade.py. Every photo carries a "Stock photo · swap for..." caption or HUD note on the page. Swap by dropping Seb's file into stock/raw, pointing the name at it in grade.py, and re-running grade.py then build.py.

| Name on site | Where | Pexels ID | Photographer | Source |
|---|---|---|---|---|
| hero-day / hero-night / hero-spec, crew-rebar | Home hero (day to knock-off scene); crew-rebar: Need workers hero, About hover image | 10202856 | This Viktọ | https://www.pexels.com/photo/10202856/ |
| crew-night | About look rows, Trade film strip, 404 | 19927813 | [CONFIRM name] | https://www.pexels.com/photo/19927813/ |
| crew-walk | Home who we are, About hero, Trade film | 8961154 | Mikael Blomkvist | https://www.pexels.com/photo/8961154/ |
| fitter | Home rail, Find work aside, Trade film | 18328333 | [CONFIRM name] | https://www.pexels.com/photo/18328333/ |
| welder | Path "Work", Trade film | 30384144 | Toni Malfilatre | https://www.pexels.com/photo/30384144/ |
| welder-tall | Trade maintenance, Find work hero | 33407055 | Felipe Silva | https://www.pexels.com/photo/33407055/ |
| sparks | Trade maintenance inset | 37431094 | Syam Arif | https://www.pexels.com/photo/37431094/ |
| haul-truck | Home rail, Need workers aside, Trade film | 33774180 | Rounak Kayal | https://www.pexels.com/photo/33774180/ |
| pit-aerial | Trade mining zoom | 32325794 | [CONFIRM name] | https://www.pexels.com/photo/32325794/ |
| pit-terraces | About story | 2892618 | [CONFIRM name] | https://www.pexels.com/photo/2892618/ |
| range | Home and About roots | 35858964 | Gu Bra | https://www.pexels.com/photo/35858964/ |
| vest | Path "Hire" (Home, About) | 8293680 | [CONFIRM name] | https://www.pexels.com/photo/8293680/ |
| road, quarry-bw | Graded, not currently placed | 6334003 (Happy Donut), 10834070 (Владимир Брызгин) | | |

Known stock compromises: the hero photo is construction steel fixing, not a mine site. It's the strongest hi-vis and reflective tape shot found; it should be the first swap once Seb's crew is shot at dusk.

Footage slot: drop media/hero.webm, hero.mp4 and hero-poster.jpg and set data-video="on" on the hero video. The scroll scene then runs over the footage.

## New typesetting lines (not in copy v1, need Kyle's OK)
- About, What we look for: second line "Three things, every time."
- Privacy hero: second line "Your details, handled properly."
- Home hero end card reuses the slogan "Good people. Quality work." under "Knock-off." (decorative, aria-hidden).

## Technical
- Logo: built from the site-v1 SVG lockup. Swap in the vector master from Seb's designer before launch.
- Domain: canonical URLs, og:url and the schema url and logo use a placeholder domain. Replace at launch.
- Staging has `noindex` on purpose (Lighthouse SEO shows 63 because of it). Remove at launch.
