# One Lab, Two Sites (class and public builds)

> **Tags**: `build`, `publishing`, `physicshero`, `differentiation`, `firestore`, `privacy`
> **Last Updated**: 2027-01-01

Ryan's labs can be published twice from one source:

| | Class site | Public site |
|---|---|---|
| Address | rrmudry.github.io | physicshero.net (repo `rrmudry/physicshero`) |
| For | Assigned work | Anyone |
| Holds | Period picker, class versions, sign-in, Firestore, grading | Open lab first, then a guided lab chosen by the math it uses |
| Never holds | | Firebase, period numbers, grades, Classroom, the Desmos key |

The source always lives in this repository. The page in `physicshero` is a build output, so never edit it there.

## Layout of a lab
- Shared: physics, scene, graph, lesson pages, app code, `css/style.css`. This is nearly everything.
- `js/site.class.js` and `js/site.public.js`: each sets `window.Site`. Shared code reads `Site` and never checks which site it is on.
- `src.html`: wrap markup or scripts for one site in `<!-- class-only --> ... <!-- /class-only -->` or `<!-- public-only --> ... <!-- /public-only -->`.
- Class features such as Firestore scripts and sign-in go inside `class-only` blocks and `site.class.js`.

## Build both
```
node scripts/inline-studio.js rocket-cart-lab
node scripts/inline-studio.js rocket-cart-lab --public ../physicshero
```
Each site is then committed and merged in its own repository, so one can go live without the other. The public build stops if the page still needs a file from this repository or mentions Firebase, Firestore, a period number, Google Classroom or a school address.

After changing shared code, run both builds. A new public lab also needs a card in the `physicshero` `index.html`.

## `Site` settings (reference: `rocket-cart-lab/`)
`saveKey`, `freeName`, `choices` (label, tier, and period or about), `preview`, `anyPart` (all parts open; skipped data is filled in and the table says so), `readTime` (the wait after a miss), `ideas` (open lab prompts).

## Turning an existing studio app into a public lab (reference: `Unit_3/ke_crash_lab/`)
The Unit 3 studios share one app skeleton (`app-core.js`, `app-shell.js` and so on). Keep their look, and add a start screen and an open lab.

- `assets/public-lab/start.js` and `start.css` are shared by every studio. The start screen reads `window.Site`, offers the open lab and the guided paths, saves each one separately in the browser, and calls `Lab.start(profile, state, save)`. Load them in a `public-only` block and end with `PublicLab.boot(KELab)`. Pages can be linked with `?open=1` or `?path=<id>`.
- `Site` fields the studio code reads: `graded` (grade, certificate and game reward), `anyPart` (all parts open), `readTime` (the wait after a miss), `skills` (public wording for the quiz skills). The start screen also reads `title`, `about`, `openAbout`, `saveKey`, `paths` (id, label, about, tier), `ideas` and `ngss`.
- The open lab is a mode in `js/app-open.js`, registered as `A.modes.open`. A mode supplies its own stage, table and task card.
- The public folder name uses hyphens: `ke_crash_lab` becomes `ke-crash-lab/`.
- Public builds drop code comments, because comments in these apps mention class details. Put anything about grading or class periods in a `class-only` block, not in shared text.
- Give the lab its own `favicon.svg`, checked at 16 px, and a 1280 × 720 `thumbnail.webp` in the public folder for the home page card (see **Card Thumbnail Standard** below).

## Card Thumbnail Standard (`thumbnail.webp`)
Portal cards on `physicshero.net` hide their HTML heading (`<h3 class="card-title visually-hidden">`), so **the thumbnail itself is both the card's title and visual hook**. Every new or updated webapp card must follow this standard:
- **Dimensions & format**: `1280 × 720` (`16:9`) WebP saved at `../physicshero/<lab>/thumbnail.webp`.
- **Large, unmistakable title**: Render the lab name huge and high-contrast in the lab's display typography (with a crisp outline or offset silhouette shadow if over busy/light backgrounds) so it reads effortlessly when shrunk to ~300 px card width.
- **Close-up hero visual, zero UI chrome**: Frame a dedicated, dramatic close-up render of the simulation's 3D/2D scene in action (key character/vehicle/apparatus and the signature physics visual — e.g. force/velocity/displacement vectors). **Never** use a raw full-page app screenshot showing the right-hand lesson sidebar, input fields, nav bars, or tiny HUD text.
- **Visual inspection gate**: Always open the generated `thumbnail.webp` with `read_file` before committing to verify framing, zero overlaps, and instant legibility at card scale.
