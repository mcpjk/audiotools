# CLAUDE.md

Working notes for this repo. Read before changing anything.

## What this is

Loudspeaker design calculators served as a static multi-page site under
`macapeh.com/audio/design/`, through the `macapeh-site` hub Worker's service
binding (see README → Deployment; keep vite `base: "./"`). Everything computes client-side — no backend, no
network calls, no analytics, no external libraries beyond React.

**THE TWO GINKGO TOOLS LEFT THIS REPO ON 2026-09-09** (now served at
`macapeh.com/audio/design/multicell/`), repo **`mcpjk/ginkgoMulticell`**, with their full
history: they had reached ~20,800 lines against these four tools' ~3,500, and
~99% of a five-minute build gate every unrelated change had to pay. The two
redirect stubs they left behind (`ginkgo-horn.html`, `ginkgo-rim-lab.html`)
were deleted on 2026-11-13, when the old hostname was retired; only the
landing page's card links to the multicell horn now.
**`src/palette.js` is the ONE file the repos share.** Its master lives in the
hub, `mcpjk/macapeh.com` at `public/_site/palette.js`, served at
`macapeh.com/_site/palette.js`; this repo and ginkgoMulticell carry
byte-identical copies. A palette change goes into the master first, then is
copied into BOTH tool repos, and `npm run check:palette` runs in both. Site-wide
conventions are in the hub's `STYLE.md` (`macapeh.com/_site/STYLE.md`).
Everything about the horn physics — the standing acoustic priority, the
findings, the task queue — went with the tools and now lives in that repo's
`CLAUDE.md`, `FINDINGS-ARCHIVE.md` and `NEXT-SESSION.md`. Do not re-derive it
here; go and read it there.

An earlier tool, CD Exit Cell Division, was deleted once the multicell tool
superseded it. `cd-exit-divider.html` 404s in production — Workers Assets
defaults `not_found_handling` to none — but `npm run preview` falls back to the
landing page instead, so a 200 there is not the deployed behaviour. If that
link ever needs to live again, the tool is in the history.

Tools are usually iterated **one at a time in separate sessions**. Assume you
are touching one tool and that the others must come out byte-identical.

This file is short because the physics left with the Ginkgo tools. Keep it
that way: it is loaded in full at the start of every session here, and the
lesson from the Ginkgo side — where it reached 3650 lines, about 65k tokens
before anyone had typed anything — is that nothing enforces brevity except
deciding to.

## The look: /_site/paper.css, served by the hub

Every entry page links `/_site/paper.css` and has `<body class="paper">`. That
stylesheet, in the hub (`mcpjk/macapeh.com`, `public/_site/`), is the ONLY
place the site's look is edited; its rules are `macapeh.com/_site/STYLE.md`
and every part is drawn on `/_site/specimen.html`. In a tool: panels are
`className="p-sheet"`, toggles `className="p-chip"` with `aria-pressed`,
inputs `className="p-well"`, sliders the layered `.p-slider` markup with
`--v` set from the value, readout tiles `.p-metric`. Inline styles are for
layout and plot marks only. Plots are flat ink on a sheet; colour them from
`C` (below). Nothing here copies paper.css: `npm run dev`/`preview` proxy
`/_site` to macapeh.com, or to `SITE_ORIGIN=http://localhost:8788` for a
local hub.

## Layout

```
index.html                local index for dev and the test sweep — NEVER
                          served publicly; the hub renders the public one
horn-calculator.html      → src/horn-main.jsx        → HornCalculator
src/horn-model.js         its physics, split out so node can test it
annular-flh.html          → src/flh-main.jsx         → AnnularFLHCalculator
directivity-match.html    → src/directivity-main.jsx → DirectivityMatch
aperture-wavefield.html   → src/aperture-main.jsx    → ApertureWavefield
box-modes.html            → src/box-modes-main.jsx   → BoxModes
src/box-modes-model.js    its physics, split out like horn-model.js
cavity-modes.html         → src/cavity-modes-main.jsx → CavityModes
src/cavity-model.js       its physics: STL → cut-cell grid → Lanczos modes
src/cavity-worker.js      runs the eigen-solve off the page's thread — the
                          one tool with a worker; seconds-to-minutes of
                          compute would otherwise freeze the page
crossover-scope.html      → src/crossover-scope/main.js (plain DOM + canvas,
                          not React; served under /audio/learn/). The first
                          tool with its own folder: read its CLAUDE.md
src/crossover-scope/model.js  its physics; scripts/test-crossover.mjs checks it
line-spl.html             → src/line-spl-main.jsx    → LineArraySPL
src/line-spl-model.js     its physics: image-summed line, driver limits,
                          broadband allocation; scripts/test-line-spl.mjs
src/palette.js            shared theme tokens — a COPY of the hub's master
                          (see below); keep it byte-identical
scripts/palette-gen.mjs   regenerates the neutral ramp
scripts/test-horn.mjs     closed forms for horn-model.js — the build runs these
scripts/test-box-modes.mjs  closed forms for box-modes-model.js — so does this
scripts/test-cavity.mjs   closed forms for cavity-model.js — and this (~10 s)
tests/calculators.spec.js the render sweep + the landing page links
vite.config.js            the `input` map is what makes this multi-page
wrangler.jsonc            Cloudflare deploy + custom domain
```

Each tool is its own real HTML entry point. There is **no client-side router**,
and that is deliberate: direct links, bookmarks and refreshes work with no
server rewrite rules. Do not introduce one.

## Commands

```bash
npm install
npm run dev        # localhost:5173
npm run build      # check:palette, then test:horn, then vite → dist/
npm run preview    # serve the built output as deployed
npm run test:horn  # closed-form vectors for src/horn-model.js
npm run test:box   # closed-form vectors for src/box-modes-model.js
npm run test:cavity  # closed-form vectors for src/cavity-model.js
npm run test:crossover  # closed forms for src/crossover-scope/model.js
npm run test:line  # closed forms for src/line-spl-model.js
npm run test:ui    # Playwright: the render sweep and the landing page links
```

## Adding a tool

1. Component in `src/`, with a `export default function`.
2. Mount script in `src/` — copy an existing one, change the two names.
3. Entry HTML at the repo root — copy an existing one, change `<title>` and
   `<script src>`.
4. Register it in **three** places:
   - `vite.config.js` → the `input` map. **A page missing from this map is
     silently not built** — no error, it just never appears.
   - `index.html` → an `<a class="card">` block. This landing page is only for
     `npm run dev` / `npm run preview`; the public site never serves it (the
     hub sends a tool's `index` link to that tool's section page).
   - **The hub, in its own repo `mcpjk/macapeh.com`** → a `TOOLS` entry in
     `src/site.js` (public path, `service: "AUDIOTOOLS"`, `page` = the entry
     HTML's name without `.html`, title, blurb). **Without it the tool is
     built and deployed but has no public URL**, and the hub's index never
     lists it. The hub auto-deploys on a push to its `main`.

Renaming an entry HTML file breaks its public URL the same way: the hub asks
for the page by name, so change its `page` in `src/site.js` in step with the
rename.

## The palette

`src/palette.js` is the single source of colour in this repo — a copy of the
master in the hub (`public/_site/palette.js`), which the hub's own index pages
also import.
**Import it; never redeclare a local `C`; never write a raw hex in a tool.**

```js
import { C } from "./palette.js";
```

`npm run check:palette` enforces all three, and the build runs it first. It
also checks that every entry HTML's inline background and favicon still match
`C.page`. A line that genuinely needs a fixed colour whatever the theme — black
for CAD/SVG export — opts out with a trailing `palette-exempt` comment.

### Role names, not colour names

The palette has two layers: themes hold values, tools consume **roles**.

```
page panel panelAlt      grounds
border borderStrong      rules and outlines
ink inkDim inkMuted      type, three weights
series1..series7         data marks, fixed order
accent accentDim         the one highlight
reference                marker / crosshair lines
```

**New tools should use role names.** `C.amber` pins a tool to a colour;
`C.series1` lets the theme move it. The older tools still use legacy aliases
(`bg`, `surface`, `text`, `amber`, `blue`, …) which map onto the roles, so they
keep working — but do not add more.

The clearest illustration is `C.white`. It means "the reference-line colour",
so on the light theme it resolves to near-black ink, and every tool that draws
a crosshair follows the theme without being edited.

### Switching or changing a theme

```bash
# edit THEME in src/palette.js -> "washi" (light, paper) | "sumi" (warm dark)
npm run theme:sync      # push the new values into the entry HTML files
npm run check:palette   # confirm nothing drifted
```

Every tool follows from the palette import. The entry pages need the sync step
because they carry literal colours: the background and the inline SVG favicon
have to paint before any JS runs, or the page flashes the wrong colour on load.
Each of those values is tagged with the role it holds —
`background:#f4efe7;/*theme:page*/` — which is what lets the sync rewrite them
safely. Verified as a round trip: washi to sumi and back returns every page
byte-identical.

To change values, edit the OKLCH specs in `scripts/palette-gen.mjs` and re-run
it; it prints a block that replaces the theme in the hub's master `palette.js`,
which is then copied here and to ginkgoMulticell. It is written to
reproduce the committed theme exactly, so a diff should show only comments.
Do not hand-edit hexes — that is how a ramp stops being a ramp.

### Why the values are what they are

The active theme is `paper` (2026-12-05): its grounds and inks copy
paper.css's tokens, which are their source, and its series are washi's,
below. Against the sheet the weakest series (series1) is 3.12:1, so plots sit
on a sheet, never on the desk. The washi theme comes from a traditional
Japanese colour plate — 千草鼠
chigusa-nezumi, 砥粉色 tonoko-iro, 媚茶色 kobicha-iro, 黒色 kuro, on washi paper.

Those four are used as a **hue family, not as literal values**. As printed they
cannot survive as thin marks: against the paper the gold measures 1.70:1 and
the sage 2.91:1, where a plot line needs 3:1. They work in the book because
they are large blocks. Each hue was re-stepped in OKLCH to the lightness its
role needs.

Series lightness is spread from 0.44 to 0.64 deliberately. Separation that
survives colour-blindness comes from lightness, not hue — red, green and gold
all collapse toward one hue under deuteranopia, so they are held apart in
lightness instead. 0.64 is the ceiling where a mark stops clearing 3:1.

There is a standing tension here: muting the colours makes them prettier and
less distinguishable. Muted was tried and pushed the worst pair below the
normal-vision floor, so the slightly more saturated step was kept. If you
retheme, re-run the data-viz palette validator on the series before trusting
them — every combination that can appear together on one chart should pass.

Anything that mixes colour numerically — the Aperture Wavefield canvas colour
map, for instance — must derive its endpoints from `C` rather than hard-coding
RGB. That tool once held the background as raw `(12, 15, 20)` in its pixel
loop, which left the canvas off-theme when the palette changed.

## Component conventions

Match what is already there rather than modernising it:

- Self-contained single files, `import React` plus the palette, nothing else.
- Inline style objects, no CSS modules, no styling library.
- Hand-rolled SVG for all plots — no charting library.
- Physics helpers as plain top-level functions above the component.
- **One exception, deliberate**: `HornCalculator.jsx` keeps its physics in
  `src/horn-model.js` — a plain module with no React and no colour — so that
  `scripts/test-horn.mjs` can import it under node and check it against closed
  forms. The Ginkgo tool established this pattern before it left. Split a tool
  this way only when it has enough physics AND enough independent closed forms
  to make the tests worth having. Do not split for tidiness; the single-file
  convention is the default for a reason. Box Modes is the second tool split
  this way (2026-11-02): the exact 1D duct solution and the lumped-compliance
  limit are real referees for its modal sum, and on its first run the suite
  caught the disc sampler over-weighting the cone's rim by 30%. **The split earns its keep the first time it runs**: it found
  the tractrix orientation bug, which had shipped and which no amount of
  comparing against the tool's own previous output could have caught.
- A long comment block at the top of each tool stating the model, its
  assumptions, and the direction of error for each simplification. **Keep this
  current.** If you change the physics, change that block in the same edit.
- Metric units throughout.

## Verifying a change

`vite build` succeeding proves almost nothing here — these tools compile fine
and then fail at runtime, and a wrong coefficient compiles perfectly. Before
claiming a change works:

1. `npm run build`, then `npm run preview`.
2. Load every page and confirm no console errors — a broken component mounts
   an empty `<div id="root">` and the page just looks blank.
3. For a physics change, check the number against a closed form computed
   independently, not against the tool's own output. Vary one input at a time
   and confirm the result moves the way theory says it should.
4. For anything in `src/horn-model.js`, `npm run test:horn` must pass. It
   checks against closed forms — the exponential and cosh limits of the Hypex
   family, the round trip through `hypexLengthForRatio`, the tractrix's
   defining constant-tangent-length property, `sqrt(T)` scaling of the speed
   of sound — never against the tool's own previous output. **A physics
   change there without a matching change to that script is a change that has
   not been verified.** If a test starts failing, work out which of the two is
   wrong before touching either: when this suite was first run, three checks
   went red and ALL THREE were the test's fault, not the model's.
   **`ApertureWavefield.jsx`, `AnnularFLHCalculator.jsx` and
   `DirectivityMatch.jsx` still have no suite at all**, so a wrong
   coefficient in any of them compiles, renders and is wrong. Aperture is the
   next one worth doing — the flat-piston closed form asin(0.6034·λ/w) gives
   it a real referee. FLH and Directivity may not carry enough independent
   closed forms to be worth it; check before splitting.
5. `npm run test:ui` covers the render sweep and the landing page's links. The
   Ginkgo card is asserted by its TARGET only, never that macapeh.com is up —
   that is the hub's business and is not observable from here.

For headless rendering checks, launch Playwright's own Chromium with no
`executablePath` (`chromium.launch()`); it resolves the installed build itself.
Do not hard-code a versioned path such as `/opt/pw-browsers/chromium-NNNN/…` —
the 1194 build this note once named was replaced (by 1243) and the path went
stale.

## Deployment

Push to `main` → Cloudflare builds and deploys the `audiotools` Worker, which
has no hostname of its own: the hub serves it. The old
`audiotools.kiiworkshop.com` was retired on 2026-11-13 with no redirect. `dist/` and
`node_modules/` are gitignored; Cloudflare regenerates both.

Gotchas that have already bitten once each:

- `NODE_VERSION=22` is set in the Cloudflare dashboard. Vite 8 needs Node
  ≥ 20.19 and the default image can be older.
- `package.json` has `"type": "module"`, so `__dirname` does not exist —
  `vite.config.js` uses `import.meta.url` instead.
- The output directory is **not** a dashboard field on Workers. It comes from
  `assets.directory` in `wrangler.jsonc`. If the Vite output path changes, both
  files change together.
- A Cloudflare **custom domain** creates the DNS record; a **route** does not.
  A route on a hostname with no DNS record fails as "server not found".

## Owner context

Physics-first, changes one variable at a time, wants the mechanism explained
rather than just a recommendation, and wants simplifications and assumptions
stated rather than made silently. Good spatial intuition, not formally trained
in software, and new to git — worth explaining git concepts as they come up
rather than just running commands. Metric units, SGD for costs.

Report findings rather than silently patching things that were not asked about.


