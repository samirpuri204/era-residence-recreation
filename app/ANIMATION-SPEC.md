# ERA Residence — Animation Specification

Reference: <https://www.era-residence.com/> · Motion bundle: `public/js/era-motion.js`
Reference footage: `era-frames/` (7 669 frames, 1920×1080) + `capture/screenshot-*.png`

Every value below is read from the site's own motion source, so it is an original
setting, not an approximation. Where the recording alone was used, the row is marked
**(approx.)**.

---

## 0. Global motion system

| Item | Value |
| --- | --- |
| Smooth scroll | Lenis `duration: 1.2`, `smoothWheel: true`, `touchMultiplier: 2`, `easing: t => Math.min(1, 1.001 - 2^(-10t))`, `infinite: false` |
| GSAP ↔ Lenis | `lenis.on('scroll', ScrollTrigger.update)` + `gsap.ticker.add(t => lenis.raf(1000*t))`, `gsap.ticker.lagSmoothing(0)` |
| Nested scrollers | `[data-lenis-scroll]` gets its own Lenis, `duration: 0.6` |
| Breakpoint | `992` px (desktop behaviours gated with `gsap.matchMedia`) |
| Durations | `--dur-s 0.4s`, `--dur-m 0.8s`, `--dur-l 1.2s` (JS: `durS/durM/durL`) |
| Stagger / reveal delay | `stagger = 0.1`, `delayReveal = 0.3` |
| Eases | `InOut` = `0.75,0,0.25,1` · `Out` = `0.25,1,0.5,1` · `In` = `0.5,0,0.75,0` · `Ease` = `0.25,0.1,0.25,1` · `Write` = `0.333,0,0.667,1` · `diveIn` = `0.6,0,0,1` · `horScroll` = `0.25,0,0.75,1` · `loaderEase` = cubic path `M0,0,C0,0,0.13,0.34,0.238,0.442,0.305,0.506,0.322,0.514,0.396,0.54,0.478,0.568,0.468,0.56,0.522,0.584,0.572,0.606,0.61,0.719,0.714,0.826,0.798,0.912,1,1,1,1` |
| Viewport unit | `--_100svh` set to `innerHeight` px on load; ScrollTrigger refreshed 40 ms after resize |
| Scroll restoration | `history.scrollRestoration = 'manual'`, page forced to top at 60–100 ms |

---

## 1. Preloader (intro)

**Animation name:** Arch loader — intro
**Reference section:** frames 1–~200
**Trigger:** Page load, first visit (`sessionStorage.hasVisited` unset)
**Initial state:** Full-bleed `#340c24` panel, `--arch-w: 24vw` (desktop) / `40vw` (mobile), `--arch-y: 104vh`; arch mask sits below the fold; hero master image pre-scaled `0.75` (desktop) / `1.15` (mobile) from `transform-origin: center top`.
**Final state:** Panel gone (`display:none`), `--arch-w: 125`, `--arch-y: -100vh`; hero image at `scale(1)`.
**Sequence:**
1. `t = 0` — text parts (`data-part="a" | "h" | "p"`), containers (`data-part="ctn"`) and lines (`data-part="line"`) reveal; background veil `.preloader_bg_a` fades `0 → 0.05`, decor `0 → 1` (`durL`, `Out`).
2. Progress track `.preloader_progress_track` `yPercent -100 → 0`, `duration 4`, `loaderEase`.
3. Arch grows `24vw/104vh → 36vw/15vh`, `1.25 × durL = 1.5s`, `InOut`.
4. Arch dives `→ 125 / -100vh`, `2 × durL = 2.4s`, `diveIn`, starting at `"<90%"`.
5. In parallel: hero master image `scale 0.75 → 1`, `1.5s`, `InOut`; page transitions armed at `"<25%"`; scroll unlocked and panel hidden at the end of the dive.
**Scroll:** locked for the whole sequence (`lockScroll`), unlocked only at the end.
**Reverse:** none (one-shot).
**Mobile:** arch widths `40vw → 50vw`, hero pre-scale `1.15`.

## 2. Preloader (return visit)

**Animation name:** Arch loader — short
**Trigger:** Page load with `sessionStorage.hasVisited === 'true'` (also every Barba page change reload)
**Difference:** preloader text block `.preloader_ctn` is hidden, no text/line reveals, no progress track; veil + decor fade (`durL`, `Out`), arch `24vw/104vh → 36vw/15vh` (`1.5s`, `InOut`), dive (`2.4s`, `diveIn`), hero image `0.75 → 1`.
**Everything else:** identical timing to §1.

---

## 3. Hero entrance (text)

**Animation name:** Hero split reveal
**Reference section:** #1 hero, frames ~130–260
**Trigger:** Preloader timeline, `t = 0` (after load)
**Targets:** `[data-part="a"]` → `animateTextA`, `[data-part="h"]` → `animateTextH`, `[data-part="p"]` → `animateTextP`, `[data-part="line"]` → `animateLine`
**Split type:** A = chars (`split-char`, `smartWrap`), H = words+chars (`split-word`/`split-char`), P = lines+words with `mask: "lines"` (`split-line`/`split-word`)

| Reveal | From | To | Duration | Stagger | Ease |
| --- | --- | --- | --- | --- | --- |
| Char (A) | `opacity 0, rotateX 90, x 10rem, origin center bottom` | `opacity 1, rotateX 0, x 0` | `1.2s` + `0.3s` delay | `0.1` | `Out` |
| Word/char (H) | `opacity 0, yPercent 50, rotateY 90` | `opacity 1, yPercent 0, rotateY 0` | `1.2s` + `0.3s` | `0.05` | `Out` |
| Lines (P) | `yPercent 110` | `yPercent 0` | `1.2s` + `0.3s` | `0.1` | `Out` |
| Container (ctn) | `opacity 0, y 3.333rem (11.54rem < 992px)` | `opacity 1, y 0` | `1.2s` + `0.3s` | `0.1` | `Out` |
| Line (line) | `clip-path inset(0 0 100% 0)` | `inset(0 0 0 0)` | `1.2s` + `0.3s` | `0.1` | `Out` |

Multi-element groups add `index × stagger` to the delay. Hide state (used by sliders/navigation) mirrors it with `durS`, `In`, negative direction.

## 4. Hero scroll behaviour

**Animation name:** Hero master image scale-out
**Trigger:** Preloader end (image settles at `scale 1`), then scroll-driven parallax on inner layers (`[data-parallax="img"]` inside `.hero-w_bg`, `yPercent -15 → 15`, `scrub 0.5`).
**Pin:** none — the hero uses sticky/clip sections (`.section.clip`, `.section.arch`), no ScrollTrigger pin.

## 5. Day / night toggle

**Animation name:** Hero "by day / by night" tab
**Reference section:** hero headline row (`[data-tabs-hero]`)
**Trigger:** Click on `[data-tab-trigger="day"|"night"]`
**Sequence:** outgoing panel `display:block / position:absolute / z-index:0`; incoming panel `display:block / position:relative / z-index:1`; `ScrollTrigger.refresh()`; incoming `[data-tab="img"]` fades `opacity 0 → 1` over `durM = 0.8s`, `InOut`; outgoing panel `display:none`; divider class becomes `is-day` / `is-night`.
**Guard:** a `busy` flag blocks clicks until the timeline completes, so rapid clicking cannot desync the state.
**Reverse:** clicking the other tab plays the same transition the other way.

## 6. Section text reveals (About 1, About 2, Showcase, Contact, Footer…)

**Animation name:** `data-scroll-reveal` entrances
**Trigger:** `ScrollTrigger.create({ trigger, start: 'top bottom', once: true, onEnter: reveal })`
**Initial state:** set before the trigger (`animateText*('initial')`) — text is `visibility:hidden` until split, then hidden by transform only.
**Final state:** exactly §3 values.
**Stagger grouping:** all items sharing a `[data-scroll-reveal="w"]` wrapper animate in one timeline, in DOM order (`index × 0.1`).
**Reverse:** none — reveals are `once: true` and never replay on scroll-up (matches the reference, where re-scrolling shows settled content).
**Horizontal contexts:** when inside `[data-scroll-horizontal]` the start becomes `left bottom` with `containerAnimation`.

## 7. Parallax layers (both About sections, Showcase, Location, Contact media)

| Attribute | From | To | Start / End | Scrub |
| --- | --- | --- | --- | --- |
| `[data-parallax="img"]` | `yPercent -15` | `yPercent 15` | `top bottom` / element bottom | `0.5` |
| `[data-parallax="img-out"]` | `yPercent 0` | `yPercent 20` | `bottom bottom` / `bottom top` | `0.5` |
| `[data-parallax="img-in"]` | `yPercent -20` | `yPercent 0` | `top bottom` / `bottom bottom` | `true` |
| `[data-parallax="ctn-down"]` | `yPercent -10` | `yPercent 10` | `top 125%` / `bottom -25%` | `0.5` |
| `[data-parallax="ctn-up"]` | `yPercent 10` | `yPercent -10` | `top 125%` / `bottom -25%` | `0.5` |

All are `ease: 'none'` and honour `data-desk="off"` / `data-mob="off"` per breakpoint. Continuous scrubbing means they reverse exactly with scroll direction.

## 8. Image reveals (clip + zoom)

`animateSlide` — used on showcase slides and cards:

| Phase | Clip-path | Inner image | Duration | Ease |
| --- | --- | --- | --- | --- |
| reveal | `polygon(100% 0%,100% 0%,101% 100%,125% 100%)` → `polygon(0% 0%,100% 0%,100% 100%,0% 100%)` | `scale 1.5, xPercent 25` → `scale 1, xPercent 0` | `1.2s` (+0.3 s) | `InOut` |
| hide | `polygon(0% 0%,100% 0%,125% 100%,0% 100%)` → `polygon(0 0,0 0,0 100%,0 100%)` | `scale 1.5, xPercent -25` | `1.2s` | `InOut` |

Cards additionally scale media on hover through CSS variables (`[hover-img-card]` `--img-sc: 1 → 1.15`, `1.2s`, `--ease-out`; apartment cards `1.6s`).

## 9. Sticky / arch sections

`.section.arch` and `.section.clip` use CSS `position: sticky` plus theme classes switched by ScrollTrigger — no JS pinning, so page height is untouched and reverse scrolling restores the previous theme exactly.
`initThemeChange` creates one trigger per `[data-bg]` block:
`start: 'top top+=' + (elementTop + elementHeight/2)`, `end: 'bottom top+=' + same offset`, `onEnter`/`onEnterBack` add `theme_on-color|light|dark` to every `[data-theme]` element and remove the other two.

## 10. Hero pins (hotspots)

**Trigger:** in-view (auto) + hover
**Pulse:** `[data-pin-pulse]` `opacity 1 → 0`, `width/height 1× → 1.6×`, `durL = 1.2s`, `In`, `stagger 0.2`, `repeat -1`.
**Hover:** plus glyph `rotate 0 → -90` (`durM`, `Out`) on `mouseenter`, `→ -180` on `mouseleave`.

## 11. Showcase / apartment sliders

**Trigger:** `[data-slider="next"|"prev"]` click, 6 s auto-advance while ≥20 % visible (`IntersectionObserver`), paused when the tab is hidden.
**Cross-fade sequence:** incoming slide `display:block/relative/z1`, outgoing `display:block/absolute/z0`; outgoing text `hide` (`0.4s`, `In`), incoming media `reveal` (clip + scale, `1.2s`, `InOut`); `durM = 0.8s` hold; incoming text `reveal` (`1.2s`, `Out`, ctn offset `0.4s`); `0.4s`; outgoing slide `display:none`. Progress bar width `0 → 100%` over the auto duration with `ease: none`.

## 12. Master plan / floor plans

The reference site has **no draggable master-plan canvas**. The floor-plan area is a
responsive card grid (`.apart-cms_list`), and the interactive masterplan-style surface is
the apartment media viewer on `/apartments/*`, which implements real pointer interaction:

* Desktop: cursor `zoom-in`, click opens the lightbox; inside the lightbox drag pans,
  wheel zooms (`1×–5×`), `Esc` closes.
* Mobile: `touch-action: none`; one-finger drag pans while zoomed, pinch zooms
  (`1×–5×`), double-tap toggles zoom, release snaps back when `scale ≤ 1.05`.
* Page scroll is suppressed only while a pan/zoom gesture is active, so the page stays scrollable otherwise.

## 13. Contact section

Same `data-scroll-reveal` engine as §6 (headline chars/lines, paragraph lines, container
offsets), plus parallax media (§7) and the footer phone block. The phone number
`+34 (655) 408 648` is static text — it does **not** roll character-by-character in the
reference recording, so no rolling animation is implemented.

## 14. Footer / credits

* Footer content reveals with the standard engine (`h`, `p`, `ctn`, `line`).
* `[data-s-bar]` scroll bar: thumb progress `--progress` updated every scroll frame, label shows `00`–`100`; pointer drag maps `clientY` to document progress with `lenis.scrollTo(..., {duration: 3.2})`; cursor `grab` → `grabbing` → `grab`.
* `.credits_logo` Lottie (`/media/tftl-logo_white.json`) is driven by a paused timeline: `progress 0 → 1` while the credits block is in view, `loop: false`, `autoplay: false`.
* Header logo (`.header-logo_bg`) rotates continuously at `30 deg/s`; Lenis scroll velocity temporarily re-targets the speed to `direction × (30 + 10 × |velocity|)` over `0.3s` (`Out`) and returns to `30` after `100 ms` idle.

## 15. Hover & pointer

| Element | Effect | Timing |
| --- | --- | --- |
| `[hover-btn]` | text colour inverts, background wipe `--btn-bg-t/b --btn-bg-br 100% → 0%` | `--dur-m` `--ease-in-out` |
| `[hover-nav-item-l2]` | two stacked labels swap (`translateY 0 ↔ ±100%`, opacity cross-fade) | `0.8s` `--ease-out` |
| `[hover-img-card]` | image `scale 1 → 1.15` | `1.2s` `--ease-out` |
| `[hover-apart-card]` | media `scale` + video preview starts | `1.6s` `--ease-out` |
| Magnetic buttons (`[data-magnetic-btn]`) | inner element follows cursor up to its radius, spring back on leave | gsap `quickTo`, desktop only |
| Links (`[hover-link]`) | underline/character roll | `–dur-m` |
| Pin hotspots | plus rotates, pulse rings | see §10 |
| Body cursor | `grab`/`grabbing` on the scrollbar thumb, `zoom-in` on plan media | immediate |

## 16. Page transitions (Barba)

**Trigger:** internal link click; `[data-barba="wrapper"]` + `[data-barba="container"]` present in every page.
**Sequence:** `beforeLeave` → visible elements `hide` (`durS`, `In`) → `leave` container `opacity → 0` (`durM = 0.8s`, `In`) → `afterLeave` scroll to top, kill all ScrollTriggers, destroy local Lenis, remove container → `beforeEnter` new container `opacity 0`, re-init all scripts + parallax, `ScrollTrigger.refresh(true)` → `enter` `opacity → 1` (`0.8s`, `InOut`) → `afterEnter` re-sync `data-wf-page` and re-init the Webflow runtime.

## 17. Reduced motion

The reference site ships no `prefers-reduced-motion` branch, so the default experience is
preserved. `public/css/a11y.css` adds a CSS-only safety net (transitions and CSS
animations collapse to `0.01ms`, smooth scrolling off) that never hides content and never
interferes with the JS timelines.

---

## Verification

| Check | Live reference | Recreation |
| --- | --- | --- |
| Document height @1440 | 24 605 px | 24 605 px |
| Document height @768 | 26 716 px | 26 716 px |
| Document height @390 | 15 090 px | 15 090 px |
| Section top/height, 14 sections @1440 | — | identical to the pixel |
| Active ScrollTriggers after load | 117 | 117 |
| Split elements after load | 1 640 | 1 640 |
| Lenis instance / `.lenis` class | active | active |
| `/apartments` height after Barba nav | 8 571 px, 33 triggers | 8 571 px, 33 triggers |
| Console errors / failed requests | none | none |
| Pixel diff, full page @1440 | — | 1.19 % of pixels (video frames only) |
