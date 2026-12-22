# One Lab, Two Sites (class and public builds)

> **Tags**: `build`, `publishing`, `physicshero`, `differentiation`, `firestore`, `privacy`
> **Last Updated**: 2026-12-22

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
