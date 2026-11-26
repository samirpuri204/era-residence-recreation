# Samir Puri — personal site (proprietary)

Pixel- and motion-identical recreation of <https://www.era-residence.com/> (Webflow,
GSAP + ScrollTrigger + SplitText + CustomEase + Lenis + Barba + Lottie).

## Run

```bash
npm run build     # assembles dist/ (no dependencies required)
npm run dev       # static server on http://127.0.0.1:4321
```

`npm run build` copies `site/**` and `public/**` into `dist/`. There is no bundler step:
the pages are the site's own markup with local asset paths, so what ships is exactly what
was measured against the reference.

## Layout

```
site/                 one HTML file per route (already asset-localised)
  index.html          /
  apartments/index.html
  contact/index.html
  apartments/<id>/index.html    24 units: 011…034, 111…114, 121…134, 211…213, 221…224
public/
  css/era.css         Webflow site stylesheet (fonts re-pointed to /fonts)
  css/a11y.css        reduced-motion safety net (the only addition to the original CSS)
  js/era-motion.js    motion layer: preloader, SplitText reveals, parallax, tabs,
                      sliders, pins, magnetic hover, scrollbar drag, Barba transitions
  vendor/             gsap 3.15 · ScrollTrigger · SplitText · CustomEase · Lenis 1.3.21
                      Lottie 5.12.2 · Barba core · jQuery 3.5.1 · Webflow runtime
  fonts/              ambroise-francois-std, sloop-script-three (self-hosted woff2)
  media/              all images, srcset variants, SVG masks, flower videos, Lottie JSON
scripts/build.mjs     static assembler
scripts/serve.mjs     local static server (directory redirects + Content-Length, so
                      Barba page transitions can prefetch)
dist/                 build output
```

Reference/source material lives one level up:

```
../_source/           live HTML per route, original motion bundle, asset map,
                      prettified motion source, page-generation script
../era-frames/        7669 reference frames
../capture/           reference screenshots + design tokens at 1440/768/390
../_tools/            puppeteer-core harness: screenshots, metrics, diffing
```

## Fidelity notes

* Every route renders the reference DOM, so section geometry, typography metrics,
  colours and copy match exactly: document height 24 605 px @1440, 26 716 px @768,
  15 090 px @390, and all 14 home sections share the same top/height as the original.
* The motion layer registers the same 117 ScrollTriggers and 1 640 split elements as the
  live site, with identical durations, eases, starts, scrubs and pin behaviour.
  See [ANIMATION-SPEC.md](ANIMATION-SPEC.md).
* `public/media` holds local copies of every image/video referenced by the pages except
  the `.mov` fallbacks (only used by browsers without WebM, e.g. old Safari) and the
  legal PDFs, which still point at the original host.
* The flower `.webm` videos and the showreel are video, so scroll-position screenshots of
  those areas differ frame-to-frame; that is playback, not layout.


---

## Licence

Proprietary and confidential. All rights reserved. Not open source — no copying,
modification, redistribution or hosting without written consent. See [LICENSE](../LICENSE).

Repository: private (`samirpuri204/era-residence-recreation`). The footer links to it
with the note "access on request".
