# Dashboard Layout Patterns

## Canonical Dashboard Structure
All unit dashboards (`unit1-dashboard.html` through `unit7-dashboard.html`) follow this structure:

```
DOCTYPE html
html (lang="en" class="dark-theme")
├── head
│   ├── meta charset, viewport
│   ├── title: "Unit N Dashboard: [Topic Name]"
│   ├── favicon: assets/unitN-favicon.svg (or .png)
│   ├── TailwindCSS CDN: https://cdn.tailwindcss.com
│   ├── Chart.js CDN: https://cdn.jsdelivr.net/npm/chart.js
│   ├── Google Fonts: Inter + Fira Code (+ optional display font)
│   ├── theme.css: assets/theme.css
│   └── <style> block with unit-specific CSS variables & custom classes
├── body
│   ├── Decorative background layer (fixed, z-index: -1)
│   ├── <div data-include="header">  ← partials.js injects site header
│   ├── #app-container (max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12)
│   │   ├── <header> with unit badge, title, subtitle
│   │   ├── Navigation tabs (nav-btn buttons, horizontal scroll on mobile)
│   │   ├── Content sections (.content-section with scroll-margin-top: 100px)
│   │   │   ├── Unit Overview section (Gemini AI summary, topic cards)
│   │   │   ├── Daily Lesson Log section (cards with NGSS pill badges)
│   │   │   ├── Resources section (linked materials)
│   │   │   └── Assessment section (if applicable)
│   │   └── Modals (lesson detail drawers, NGSS popovers)
│   ├── <div data-include="footer">  ← partials.js injects site footer
│   └── <script src="assets/partials.js">
```

## Unit-Specific Theming Pattern
Each dashboard customizes CSS variables in a `:root` or `<style>` block to give a unique visual identity:

| Unit | Theme | Accent Colors | Background |
|------|-------|---------------|------------|
| Unit 1 (Intro) | Emerald/Science | `--accent`: emerald-500 | #020617 |
| Unit 2 (Kinematics) | Volt Lime/Speed | `--accent-volt: #ccff00` | #040804 |
| Unit 3 (Energy) | Amber Gold/Sky Cyan | `--accent-amber: #fbbf24`, `--accent-cyan: #38bdf8` | #080602 |
| Unit 4 (Momentum) | Orange/Impact | orange-500 tones | #020617 |
| Unit 5 (Thermo) | Red/Heat | `--accent-flame` reds | Dark charcoal |
| Unit 6 (Waves) | Indigo/Cyan | cyan/indigo gradient | #020617 |
| Unit 7 (E&M) | Amber/Blue/Spark | `--accent-spark: #fbbf24` | #020617 |

## Glass Card Pattern (Critical)
Every dashboard uses the `.glass-card` class with this exact pattern:

```css
.glass-card {
    background: rgba(15, 23, 42, 0.6);   /* varies per unit */
    backdrop-filter: blur(16px);
    border: 1px solid rgba(ACCENT, 0.2);
    border-radius: 16px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
    transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    position: relative;
    overflow: hidden;
}

.glass-card:hover {
    transform: translateY(-5px);
    border-color: var(--accent);
    box-shadow: 0 15px 40px rgba(ACCENT, 0.2), inset 0 0 20px rgba(ACCENT, 0.15);
}
```

## Navigation Tab Pattern
Dashboards use horizontal tab navigation with a glowing underline indicator:

```css
.nav-btn.active::after {
    content: "";
    position: absolute; bottom: 0; left: 0; width: 100%; height: 2px;
    background: var(--accent);
    box-shadow: 0 0 10px var(--accent);
}
```

## Daily Lesson Card & Modal Tiering Pattern (Graded vs Learning vs Practice)
Lesson cards and detail modal popups (`openLessonModal`) must clearly distinguish between graded assignments, reference resources, and practice sandboxes to eliminate student confusion:
- **At-a-glance pacing badges**: Rendered on the pacing card header:
  - `📝 GRADED WORK` (Amber/gold) if the day includes an assignment requiring submission or automated gradebook logging.
  - `📖 LESSON & NOTES` (Indigo/slate) if the day focuses on instructional slides and notes.
  - `🧪 PRACTICE` (Cyan/teal) if the day is an ungraded interactive sandbox.
- **Categorized Modal Tiers (`renderCategorizedLinksHtml` / `categorizeLessonLinks`)**:
  1. **🎯 Graded Assignments & Required Coursework**: Amber/gold glowing card with `SUBMISSION REQUIRED` badge, submission type tag (`Cloud Auto-Saved ✓`, `Canvas LMS`, etc.), point value hint, and actionable button.
  2. **📖 Learning Resources & Slide Decks**: Slate/indigo card with `STUDY & REFERENCE ONLY · NO TURN-IN NEEDED` badge, file type indicator (PPTX, DOCX, Slides), and preview link.
  3. **🧪 Practice Tools & Simulation Sandboxes**: Cyan/teal card with `OPTIONAL · UNGRADED` badge and launch button.
- **Backwards Compatibility**: The `categorizeLessonLinks(day)` function automatically categorizes legacy flat `links: { "Label": "url" }` objects via keyword and URL regex heuristics, while supporting explicit `assignments: []`, `resources: []`, and `practice: []` data arrays.
- **Absent Makeup Integration**: `missing-work.html` uses the same three-tier categorization so absent students instantly see what must be submitted to earn credit versus what slides to review.
- **Zero-Babel & Zero-unpkg Resilience**: To guarantee 100% availability on school networks (where district content filters like Securly, Blocksi, and GoGuardian block `unpkg.com`), student utility pages like `missing-work.html` MUST use native Vanilla JavaScript rather than in-browser Babel Standalone or React JSX compilation. Native DOM operations eliminate external dependencies, prevent `ReferenceError: Babel is not defined` crashes, and load instantly on Chromebooks.

## Planned Activity Fallback Pattern (Lesson Plans Subject to Change)
Future unit activities, handouts, and laboratory exercises frequently evolve based on classroom pacing, inquiry needs, and student mastery. To prevent broken links or accidental redirects to placeholder documents (e.g. copying an earlier unit Google Doc across future days):
- **Data Definition**: In `assets/lessons-data.js` and unit JSON files, planned items that do not yet have a live webapp or Google Doc MUST be flagged with:
  ```json
  {
    "title": "Modified Atwood Track Lab Report",
    "status": "planned",
    "typeLabel": "Classwork Practice",
    "submission": "In-Class Handout (Subject to Pacing)",
    "actionLabel": "In-Class Activity Notice",
    "description": "Examine net force and accelerating mass with rolling track carts."
  }
  ```
  Omit `url` or set `url: ""` so no broken link is registered.
- **UI Rendering**: In `renderCategorizedLinksHtml(day)` and card pill bars:
  - Check `isPlanned = item.status === 'planned' || item.isPlanned || !item.url || item.url === '#' || item.url.startsWith('javascript:');`
  - Render a distinct amber button card with badge `📋 PLANNED · IN-CLASS` and action `Preview Notice ℹ️`.
  - Clicking triggers `showPlannedActivityNotice(title, description, topic, dayNumber)`, opening a sleek glassmorphic modal explaining that upcoming activities are subject to pacing and official digital editions are released on the day of instruction.
- **Missing Work Graceful Degradation**: `missing-work.html` renders planned items as non-clickable `Planned In-Class` indicators rather than dead link anchors.

## Prominent Video Tutorial Card & Thumbnail Pattern
When a daily lesson includes an instructional fabrication or companion video (e.g. Cardstock Rocket fabrication tutorial, lab walkthrough):
- **Local Thumbnail Caching (District Filter Defense)**: External YouTube CDNs (`img.youtube.com`) are frequently filtered or slow on student Chromebooks. Save thumbnail assets locally into `assets/images/` (e.g. `assets/images/better_paper_rockets_thumb.jpg`) with an inline fallback: `onerror="this.onerror=null; this.src='https://img.youtube.com/vi/{id}/hqdefault.jpg';"`. Note that YouTube's `maxresdefault.jpg` returns 404 for standard resolution uploads; always use `hqdefault.jpg` as the fallback.
- **Data Schema (`assets/lessons-data.js`)**:
  ```json
  "video": {
    "title": "Better Paper Rockets Construction Video Tutorial",
    "url": "https://www.youtube.com/watch?v=357tMdb2O5A",
    "videoId": "357tMdb2O5A",
    "thumbnail": "assets/images/better_paper_rockets_thumb.jpg",
    "fallbackThumbnail": "https://img.youtube.com/vi/357tMdb2O5A/hqdefault.jpg"
  },
  "image": "assets/images/better_paper_rockets_thumb.jpg",
  "imageType": "video",
  "embed": "https://www.youtube.com/embed/357tMdb2O5A"
  ```
- **Prominent Card Rendering**:
  - Rather than cropping as a small 24px `max-h-28` exemplar image labeled "ARTWORK", render as a full 16:9 (`aspect-video`) card preview with red borders (`border-red-500/50`), glowing red play button overlay (`▶`), "▶ YOUTUBE TUTORIAL" badge, and title bar.
  - On the homepage (`index.html` `today-card`), render a prominent video banner with hover micro-animations and a direct "Watch Construction Video ↗" button.
- **Dedicated Modal Video Player**:
  - In `openLessonModal(day)`, render a full 16:9 embedded iframe player with a red header bar, description, and "Open on YouTube ↗" link rather than generic text.

Clicking a lesson card opens a detail drawer/modal containing expanded details, categorized links, and a `data-ngss` container for the full NGSS banner.

## Known Pitfalls
- **Exposing Teacher Master Keys**: Never include `Teacher Master Key`, `Teacher Key`, or `Answer Key` entries in `assignments`, `resources`, or `links` in `assets/lessons-data.js` or on unit dashboards. Dashboards are public student interfaces; answer keys belong strictly in teacher-facing offline directories and must never be linked in student lesson data.
- **Placeholder URL Copy-Paste**: Never use an existing document's Google Doc link as a generic filler for future uncreated days. Use `status: "planned"` with no URL instead, and prune stale stand-ins once interactive webapps are live.
- **Modal Header Subscript Formatting & Gradient Text Clipping (`bg-clip-text`)**:
  - Setting `modalTitle.innerText` or `textContent` escapes HTML tags, displaying literal `(F<sub>net</sub> = m · a)` to users.
  - When modal headings use gradient text (`bg-clip-text text-transparent`), inline `<sub>` or `<sup>` tags inherit `color: transparent` but do NOT inherit `background-image`, rendering the subscript text invisible.
  - **Resolution**:
    1. Use Unicode subscripts (e.g. `Fₙₑₜ`, `v₀`, `x₀`, `Δx`) in `assets/lessons-data.js` topic and title fields so characters clip seamlessly within the block text gradient and display cleanly in plaintext contexts (tooltips, Chart.js labels).
    2. Set `modalTitle.innerHTML = ...` instead of `innerText`.
    3. Include explicit CSS rules: `#modal-title sub, .bg-clip-text sub { color: var(--accent); -webkit-text-fill-color: var(--accent); font-size: 0.72em; vertical-align: baseline; position: relative; bottom: -0.22em; }`.
- **TailwindCSS CDN + custom CSS**: Dashboards use BOTH `cdn.tailwindcss.com` AND a `<style>` block. Tailwind utility classes and custom CSS coexist — don't use `@apply` since there's no build step.
- **Partials load order**: `partials.js` must be loaded AFTER the main content DOM. Place it at the bottom of `<body>`. It auto-loads `ngss-helper.js` which runs `autoInit()`.
- **Scroll margin**: Content sections need `scroll-margin-top: 100px` to account for the sticky header when using anchor navigation.
- **Decorative backgrounds**: Each unit has a unique fixed background (dot grids, speed lines, breadboard patterns). These use `position: fixed; z-index: -1` and MUST include a gradient overlay `::after` to fade the bottom.

## Evidence
- Patterns extracted across all 7 unit dashboards (`unit1-dashboard.html` through `unit7-dashboard.html`)
- Native `<dialog closedby="any">` modals with progressive-enhancement pointer light-dismiss adopted on `unit3-dashboard.html` and `unit4-dashboard.html`
- High-Contrast Light Mode + `<meta name="color-scheme">` FOUC-prevention script + Projector Mode root font scaling + live theme-adaptive HTML5 simulation canvases adopted on `unit4-dashboard.html`
- Glass card pattern confirmed consistent across all dashboards
- Navigation tab pattern consistent across all dashboards
