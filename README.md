# Orange High School Physics — Interactive NGSS Curriculum & Virtual Lab Platform

[![Live Site](https://img.shields.io/badge/Live%20Platform-rrmudry.github.io-0284c7?style=flat-square)](https://rrmudry.github.io)
[![NGSS Aligned](https://img.shields.io/badge/NGSS%203D-24%20HS%20Standards-15803d?style=flat-square)](https://rrmudry.github.io/lesson-plans.html)
[![Chromebook Ready](https://img.shields.io/badge/Chromebook%20Ready-Zero%20Plugins-7c3aed?style=flat-square)](https://rrmudry.github.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-0f766e?style=flat-square)](LICENSE)
[![Last Commit](https://img.shields.io/github/last-commit/rrmudry/rrmudry.github.io?style=flat-square&color=d97706)](https://github.com/rrmudry/rrmudry.github.io/commits/main)

![Orange High School Physics Platform Showcase](assets/README_hero.png)

A complete, browser-native **7-unit high school physics instructional platform** built for **Honors Physics**, **College-Prep (CP) Physics**, and **Conceptual Physics** at Orange High School. This repository powers an integrated ecosystem of 3D WebGL virtual labs, guided inquiry studios, daily data-literacy warm-ups, NGSS-aligned unit dashboards, and printable instructional resources—engineered to run reliably on student Chromebooks without plugins, paywalls, or installation.

> [!TIP]
> **For Visiting Educators & Administrators:** Every interactive studio that records student credit to Google Classroom also supports **Guest Mode**. Click **Continue as Guest** on the sign-in card to preview the complete lab sequence, measurement tools, data tables, graphing tasks, and mastery checks immediately with no school account required.

---

## 🎯 Instructional Design & Academic Rigor

Rather than passive animations or auto-graded clickers, every activity in this platform is built around measurable classroom utility and California Science Test (CAST) readiness:

| Pillar | Classroom Implementation & Rigor |
| :--- | :--- |
| **3D NGSS Standards Alignment** | A single curriculum registry ([`assets/lessons-data.js`](assets/lessons-data.js)) maps **179 instructional days** across **24 High School Performance Expectations** (`HS-PS1`, `HS-PS2`, `HS-PS3`, `HS-PS4`, `HS-ETS1`, `HS-ESS1`, `HS-ESS3`). Every unit dashboard renders interactive NGSS badges that open full 3D component drawers (SEPs, DCIs, CCCs, and assessment boundaries). |
| **CAST-Aligned Productive Friction** | Labs preserve authentic scientific measurement instead of auto-computing results. Students align crosshairs, read virtual metric rulers, spring scales, stopwatches, and photogates, log multi-trial tables, plot and interpret graphs, and test quantitative predictions against real physics models. |
| **Multi-Track Differentiation** | Studios scale scaffolding, algebraic expectations, and mastery checks across **Conceptual Physics**, **CP Physics**, and **Honors Physics** while grounding all three tracks in shared physical phenomena. |
| **Daily Data Literacy (Bell-Ringers)** | Structured daily warm-ups pair high-contrast graphs, data tables, and physical diagrams with conceptual synthesis prompts to build daily CAST scientific-reasoning fluency. |
| **Classroom Projection & WCAG AAA Readability** | Dashboards and flagship studios include **High-Contrast Light Mode** (≥14:1 contrast for overhead classroom projectors), **Dark Mode**, and universal **Projector Mode** root scaling (`16px` → `25px`) that dynamically re-renders HTML5 Canvas graphics. |
| **District Web-Filter & Chromebook Resilience** | Pure client-side HTML, CSS, and Vanilla ES6+ JavaScript with zero external build dependencies at runtime, zero `unpkg.com` calls, zero in-browser Babel transpilation, local library fallbacks, and automated CDN filter verification ([`scripts/audit-web-filter-cdn.js`](scripts/audit-web-filter-cdn.js)). |

---

## 📚 7-Unit Curriculum Map

All unit dashboards are live, mobile/Chromebook-responsive, and dynamically populated from [`assets/lessons-data.js`](assets/lessons-data.js):

| Unit | Instructional Focus | Core NGSS Standards | Live Dashboard |
| :--- | :--- | :--- | :--- |
| **Unit 1** | Foundations, Measurement, Precision & Data Analysis | `HS-ETS1-1`, `HS-ETS1-2`, `HS-PS1-7` | [Open Unit 1 ↗](https://rrmudry.github.io/unit1-dashboard.html) |
| **Unit 2** | 1D/2D Kinematics, Newton's Laws, Projectiles & Circular Motion | `HS-PS2-1`, `HS-PS2-2`, `HS-PS3-1`, `HS-ETS1-2`, `HS-ETS1-3` | [Open Unit 2 ↗](https://rrmudry.github.io/unit2-dashboard.html) |
| **Unit 3** | Mechanical Work, Power, Potential & Kinetic Energy, Conservation | `HS-PS3-1`, `HS-PS3-2`, `HS-ETS1-2`, `HS-ETS1-3` | [Open Unit 3 ↗](https://rrmudry.github.io/unit3-dashboard.html) |
| **Unit 4** | Momentum, Impulse & Collisions | `HS-PS2-1`, `HS-PS2-2`, `HS-PS2-3`, `HS-ETS1-1`, `HS-ETS1-2` | [Open Unit 4 ↗](https://rrmudry.github.io/unit4-dashboard.html) |
| **Unit 5** | Thermodynamics, Heat Engines & Entropy | `HS-PS3-1`, `HS-PS3-2`, `HS-PS3-4` | [Open Unit 5 ↗](https://rrmudry.github.io/unit5-dashboard.html) |
| **Unit 6** | Mechanical & Electromagnetic Waves, Optics & Big Bang Evidence | `HS-PS4-1`–`HS-PS4-5`, `HS-ESS1-2` | [Open Unit 6 ↗](https://rrmudry.github.io/unit6-dashboard.html) |
| **Unit 7** | Electrostatics, Circuits, Electromagnetism & Clean Energy | `HS-PS2-4`–`HS-PS2-6`, `HS-PS3-3`, `HS-PS3-5`, `HS-ETS1-1`–`4` | [Open Unit 7 ↗](https://rrmudry.github.io/unit7-dashboard.html) |

---

## 🔬 Flagship Virtual Labs & Instructional Studios

Click any **Launch Live** link to run the interactive activity directly on GitHub Pages.

### ⚡ Unit 3 — Work, Energy & Conservation
| Resource | Instructional Rigor & Student Task | Live App |
| :--- | :--- | :--- |
| **Roller Coaster Energy Lab (3D)** | Inspect `PEg`, `KE`, and thermal energy bars in a 3D park; track energy conservation across stations (`PEg + KE = const`), friction effects, and mass independence (`v = √(2gh)`). | [Launch Live 🔬](https://rrmudry.github.io/Unit_3/coaster_energy_studio/index.html) |
| **Kinetic Energy Crash Lab** | Compare equal-momentum vs. equal-energy vehicles, measure stopping distance into a crash barrier, and discover quadratic speed scaling (`KE = ½mv²`) from experimental graphs. | [Launch Live 🔬](https://rrmudry.github.io/Unit_3/ke_crash_lab/index.html) |
| **Pulleys & Ramps Trade-Off Lab** | Measure spring-scale force and rope/ramp distance (`W = F · d`), verify mechanical advantage vs. input work, and diagnose friction losses. | [Launch Live 🔬](https://rrmudry.github.io/Unit_3/tradeoff_lab/index.html) |
| **Mechanical Work Studio** | Distinguish force, displacement, and perpendicular force (`W = F · d · cos θ`), calculate positive/negative/zero work, and complete diagnostic mastery checks. | [Launch Live 🔬](https://rrmudry.github.io/Unit_3/work_studio/index.html) |
| **Gravitational PE Studio** | Investigate reference-height invariance (`h = 0`), log mass and height measurements on a hoist tower, plot data, and solve algebraic `PEg = m · g · h` problems (`g = 10 m/s²`). | [Launch Live 🔬](https://rrmudry.github.io/Unit_3/pe_studio/index.html) |
| **Potential Energy Practice** | Scaffolded GUESS-method problem sets covering gravitational (`PEg = m · g · h`) and elastic (`PEs = ½kx²`) potential energy with targeted mistake feedback. | [Launch Live 🔬](https://rrmudry.github.io/Unit_3/pe_practice/index.html) |
| **Coaster Forge 3D** | Engineering design sandbox where students build custom 3D coaster tracks with loops and launches while respecting `g`-force and energy constraints. | [Launch Live 🎢](https://rrmudry.github.io/coaster-maker/index.html) |

### ⚙️ Unit 2 — Kinematics, Forces, Projectiles & Circular Motion
| Resource | Instructional Rigor & Student Task | Live App |
| :--- | :--- | :--- |
| **Highway Curve Lab** | Test maximum safe cornering speeds on dry, wet, and icy off-ramps; plot `v_max` vs. radius and friction coefficient (`μ`) to engineer safe exit speeds. | [Launch Live 🔬](https://rrmudry.github.io/Unit_2/highway_curve_lab/index.html) |
| **Centripetal Force Lab** | Measure inward tension on a revolving puck using a virtual air table and force dial; analyze non-linear `F_c` vs. `v` trends and predict new radii. | [Launch Live 🔬](https://rrmudry.github.io/Unit_2/centripetal_force_lab/index.html) |
| **Monkey Hunter Studio** | Prove projectile independence of horizontal and vertical motion (`Δy = ½gt²`) by analyzing drop distance below a straight line of sight. | [Launch Live 🔬](https://rrmudry.github.io/Unit_2/monkey_hunter_studio/index.html) |
| **Projectile Target Arena** | Measure launch speed via photogate timing, compute horizontal range from cliff height, and verify predictions on a live target range. | [Launch Live 🔬](https://rrmudry.github.io/Unit_2/horizontal_projectile_workbench/index.html) |
| **Projectile Range Studio** | Split angled launches into `v_0x` and `v_0y`, calculate flight time, and compare complementary launch angles (`30°` vs. `60°`). | [Launch Live 🔬](https://rrmudry.github.io/Unit_2/projectile_range_studio/index.html) |
| **Vector Decomposition Studio** | Measure launch arrows on coordinate grids and practice trigonometric component splitting (`v_0x = v_0 cos θ`, `v_0y = v_0 sin θ`) with targeted degree/radian diagnostics. | [Launch Live 🔬](https://rrmudry.github.io/Unit_2/vector_decomposition_studio/index.html) |
| **Newton's 2nd Law Studio** | Experiment with a dual-pulley horizontal Atwood machine to isolate net force vs. total system mass (`a = F_net / M_total`). | [Launch Live 🔬](https://rrmudry.github.io/Unit_2/newtons_second_law_studio/index.html) |
| **Mass, Weight & Zero-G Studio** | Separate inertial mass (`kg`) from gravitational weight (`F_g = m · g`) across Earth, Moon, Mars, and orbital microgravity environments. | [Launch Live 🔬](https://rrmudry.github.io/Unit_2/mass_weight_studio/index.html) |
| **Acceleration Studio** | Master signed 1D acceleration (`a = Δv / Δt`), distinguishing slowing down vs. speeding up in positive and negative directions. | [Launch Live 🔬](https://rrmudry.github.io/Unit_2/acceleration_studio/index.html) |
| **Dual-Graph & Position-Time Studios** | Translate motion stories between position-time (`x–t`) slopes and velocity-time (`v–t`) graphs with immediate diagnostic hints. | [Dual-Graph ↗](https://rrmudry.github.io/Unit_2/dual_graph_studio/index.html) · [Position-Time ↗](https://rrmudry.github.io/Unit_2/position_time_graph_studio/index.html) |

### 🌊 Waves, Optics, Momentum & Thermodynamics (Units 4–6)
| Resource | Instructional Rigor & Student Task | Live App |
| :--- | :--- | :--- |
| **3D Refraction Lab** | Virtual optical bench with line-of-sight pin alignment and adjustable refractive index (`n`) to investigate Snell's Law in 3D. | [Launch Live 🔬](https://rrmudry.github.io/Unit_6_Waves_Radiation/refraction_lab/index.html) |
| **Ripple Tank Simulator** | Real-time 2D wave tank modeling single/double-slit diffraction, constructive/destructive interference, and reflection. | [Launch Live 🔬](https://rrmudry.github.io/Unit_6_Waves_Radiation/ripple_tank/index.html) |
| **Signal Analyzer** | Frequency-domain waveform exploration, harmonic synthesis, and analog vs. digital signal encoding. | [Launch Live 🔬](https://rrmudry.github.io/Unit_6_Waves_Radiation/signal_analyzer/index.html) |
| **Pendulum Mastery Lab** | Controlled period testing (`T` vs. length, mass, and amplitude) with data validation. | [Launch Live 🔬](https://rrmudry.github.io/Unit_6_Waves_Radiation/pendulum_lab/index.html) |
| **2D Momentum Lab** | Vector-based elastic and inelastic collision workbench with customizable mass and velocity vectors. | [Launch Live 🔬](https://rrmudry.github.io/physics-2d-momentum-lab/index.html) |
| **Solar Structure Sim** | Multi-layer 3D exploration of stellar fusion zones, radiative/convective transport, and solar dynamics. | [Launch Live 🔬](https://rrmudry.github.io/Solar_Structure_Sim/index.html) |
| **Entropy & Inverse Square Labs** | Interactive models of thermal energy dispersal (`ΔS`) and `1/r²` radiation intensity drop-off. | [Entropy ↗](https://rrmudry.github.io/Entropy_Simulation/index.html) · [Inverse Square ↗](https://rrmudry.github.io/Inverse_Square_Law/index.html) |

### 📊 Data Literacy, Daily Warm-Ups & Skill Builders
- **[CAST Data Analysis Studio](https://rrmudry.github.io/Data_Analysis/index.html)** — Student graphing, linear regression, and statistical data-story builder modeled on California Science Test (CAST) workflows.
- **[Daily Bell-Ringer Platform](https://rrmudry.github.io/Bell-Ringer/index.html)** — Daily phenomenon warm-up workbench pairing SVG diagrams/data tables with conceptual reflection.
- **Interactive Equation & Problem Trainers** — [Physics Speed Calculator](https://rrmudry.github.io/physics_speed_calculator/dist/index.html) · [Kinematic Velocity Calculator](https://rrmudry.github.io/kinematic_velocity_calculator/dist/index.html) · [Newton's 2nd Law Calculator](https://rrmudry.github.io/newtons_second_law_calculator/index.html)
- **[Physics & Strategy Games Arcade](https://rrmudry.github.io/games.html)** — Curated classroom enrichment including *Coaster Forge 3D*, *Rat Rod Racers*, *Skydiving Game*, *Cannon Duel*, and *Battleship*.

---

## 🛡️ Governance, Privacy & Classroom Integration

This platform is designed for transparent public-school deployment:

- **Live Portal & Lesson Calendar:** [Homepage](https://rrmudry.github.io) · [Daily Lesson Plans](https://rrmudry.github.io/lesson-plans.html)
- **Compliance & Transparency Pages:** [AI & Student Privacy FAQ](https://rrmudry.github.io/ai-privacy-faq.html) · [Privacy Policy](https://rrmudry.github.io/privacy.html) · [Accessibility Statement](https://rrmudry.github.io/accessibility.html)
- **Authentication & Data Isolation:** Classroom sign-in uses district-scoped Google Sign-In (`@orangeusd.org`) backed by Firebase Authentication and Cloud Firestore security rules (`firestore.rules`).
- **Google Classroom Integration:** Optional CLI tooling in `sync-classroom/` syncs completion scores back to Google Classroom coursework. All student submissions, rosters, teacher answer keys, and generated PDF reports are strictly excluded from version control via [`.gitignore`](.gitignore) so zero student records ever enter the public repository.

---

## 🛠️ Architecture & Local Development

### Technology Stack
- **Frontend:** Vanilla ES6+ JavaScript, HTML5 Canvas, Three.js (WebGL), Chart.js, CSS custom properties (`rem`-scaled for projector mode).
- **Curriculum & Standards Engine:** Centralized data store (`assets/lessons-data.js`) + declarative DOM standard popovers (`assets/ngss-helper.js`) + shared site navigation (`assets/partials.js`).
- **Backend & Tooling:** Firebase Authentication, Cloud Firestore, Google Classroom API (`googleapis`), and Node.js automated verification scripts (`scripts/`).

### Repository Structure
```text
rrmudry.github.io/
├── index.html                 # Public course portal & unit navigation
├── unit1-dashboard.html       # Unit 1–7 interactive pacing & NGSS dashboards
│   ... unit7-dashboard.html
├── lesson-plans.html          # Searchable 179-day NGSS lesson calendar
├── games.html                 # Physics simulation games & enrichment arcade
├── Unit_2/                    # Kinematics, Dynamics, Projectiles & Circular Motion labs
├── Unit_3/                    # Work, Power, Potential & Kinetic Energy studios
├── Unit_6_Waves_Radiation/    # Waves, Optics, Signal Analysis & Astronomy labs
├── Bell-Ringer/               # Daily phenomenon warm-up system
├── Data_Analysis/             # CAST-style graphing & data analysis studio
├── assets/                    # Single-source curriculum data, NGSS helper, styles, SVGs
├── partials/                  # Shared header & footer components
├── scripts/                   # CDN filter audit, Firestore rule checks, timestamp updater
└── sync-classroom/            # Google Classroom assignment deployment & grade sync CLI
```

### Running Locally
Because the platform uses static client-side assets with zero required runtime bundler:

```bash
git clone https://github.com/rrmudry/rrmudry.github.io.git
cd rrmudry.github.io
python3 -m http.server 8000
```

Then open `http://localhost:8000` in any browser. To verify district web-filter compliance across all student-facing pages:

```bash
node scripts/audit-web-filter-cdn.js
```

---

© 2026 Ryan Mudry • Created for Orange High School Physics • Licensed under the [MIT License](LICENSE)
