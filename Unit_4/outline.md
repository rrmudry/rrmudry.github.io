# 💥 Unit 4: Momentum & Impulse
**Course:** Physics of the Universe (High School)  
**Unit Number:** 4 (Semester 2 Launch Unit)  
**Duration:** 23 Instructional Days (5 Instructional Weeks)  
**Dates:** Jan 11, 2027 – Feb 11, 2027 *(Excludes MLK Jr. Day: Mon, Jan 18, 2027; OHS Modified Days: Mon, Jan 25 & Mon, Feb 8, 2027; ends before Presidents' Day Weekend: Fri, Feb 12 – Mon, Feb 15, 2027)*  
**Core Standards:** HS-PS2-1, HS-PS2-2, HS-PS2-3, HS-ETS1-1, HS-ETS1-2  
**Standard Constant:** g = 10 m/s² (downward gravitational acceleration)

> **Folder Note:** New Unit 4 studios, printable exit cards, and handouts live in `Unit_4/`. Existing root-level apps (`rocket-cart-lab/`, `castle-crash-lab/`, `conservation-of-momentum/`, `physics-momentum-lab-report/`, `physics-2d-momentum-lab/`, `operation-safe-heeler.html`) remain at the repository root so published links, Jest tests, and `physicshero` build paths stay intact.

---

## 🎯 Unit Overview & Pedagogical Progression

Students shift from forces and energy accounting into the physics of **impacts, collisions, and crash safety**. Through interactive 3D labs, hands-on barrier engineering, and explosion/collision modeling, students measure **Momentum** (`p = m · v`), **Impulse** (`J = Fₙₑₜ · Δt`), and the **Impulse–Momentum Theorem** (`Fₙₑₜ · Δt = m · Δv`), then apply **Conservation of Momentum** across 1D/2D explosions, elastic bounces, and inelastic crushes.

### Essential Questions (EQs)
1. **EQ1 (Momentum & Impulse):** How do mass and velocity combine to make a moving object harder to stop, and how do force and contact time change that motion?
2. **EQ2 (Crash-Safety Engineering):** How can crumple zones, airbags, and crash barriers increase stopping time to lower the peak force on a passenger?
3. **EQ3 (Conservation & Collisions):** Why does the total momentum of a closed system stay the same before and after an explosion or collision—even when objects stick together?
4. **EQ4 (Elastic vs. Inelastic & Design):** What separates a bouncy elastic collision from a permanent inelastic crush, and how does that inform real protective gear designs?

### Class Differentiation Framework
- **Periods 1–3 (Conceptual Physics):** Whole numbers, worked rows, ratio patterns ("twice the time → half the force"), visual momentum bar charts, and multi-step problems split into sequential boxes with no division or trigonometry.
- **Periods 4–6 (CP Physics):** Stacked single-formula problem solving (`p = m · v`, `Fₙₑₜ · Δt = m · Δv`, `m₁v₁ᵢ + m₂v₂ᵢ = m₁v₁f + m₂v₂f`) with embedded Desmos calculation checks and SI units (`kg·m/s`, `N·s`, `N`, `s`).
- **Period 0 (Honors Physics):** Signed velocities (`right +`, `left −`), intercepts on `p–t` graphs, piecewise `F–t` pulse areas, `F` vs. `1/Δt` linearization, crush-distance stops (`Δt = 2d ÷ v₀`), 2D `(vₓ, vᵧ)` component conservation, and kinetic energy retention checks.

---

## 📅 Weekly Curriculum Blueprint

### Week 1: Momentum & Impulse Foundations (Jan 11 – Jan 15, 2027)

#### Day 1 — Mon, Jan 11, 2027
- **Title:** Understanding Car Crashes & Impact
- **Type:** Activity
- **DOK:** DOK 1
- **Standards:** HS-PS2-1, HS-PS2-2
- **Essential Question:** EQ1
- **Summary:** Welcome back! Transition from static forces to the physics of impact with crash-test analysis and quick hallway cart demos.
- **Differentiation:**
  - *P1–3:* Visual comparison of heavier vs. faster carts hitting foam blocks with qualitative arrows.
  - *P4–6:* Add a simple `m`, `v`, `p` observation table with signed speeds.
  - *P0:* Compare kinetic energy vs. momentum for equal-momentum carts.
- **Links:** [MythBusters: Crash Force Video](https://www.youtube.com/watch?v=2XKOzibVqJg)

#### Day 2 — Tue, Jan 12, 2027
- **Title:** Momentum Foundations (`p = m · v`)
- **Type:** Activity
- **DOK:** DOK 2
- **Standards:** HS-PS2-1, HS-PS2-2
- **Essential Question:** EQ1
- **Summary:** Measure, record, and graph how mass and velocity determine an object's momentum — replacing the legacy SharePoint PowerPoint.
- **Differentiation:**
  - *P1–3:* Worked row + ratio doubling ("twice the speed → twice the momentum").
  - *P4–6:* Plot `p` vs. `v`, find mass from slope, one-step Desmos `p = m · v`.
  - *P0:* Signed velocities (`+`/`−`), `Δp = m(vf − v₀)` including bounces.
- **Links:** None yet *(planned: Momentum Foundations Studio)*

#### Day 3 — Wed, Jan 13, 2027
- **Title:** Rocket Cart Lab: Impulse & Momentum
- **Type:** Lab (Graded 3D Studio — 10 pts: 6 guided + 4 Mastery Check)
- **DOK:** DOK 3
- **Standards:** HS-PS2-1, HS-PS2-2
- **Essential Question:** EQ1
- **Summary:** Fire a rocket cart along a frictionless 3D sky rail, graph momentum vs. burn time, verify `Fₙₑₜ · Δt = Δp`, complete the 5-question Mastery Check, and earn a PDF certificate (`≥ 75%`).
- **Differentiation:**
  - *P1–3:* Whole numbers, forward motion only, ratio pattern with no division.
  - *P4–6:* Slope of `p–t` graph = net force; solve for `F`, `t`, or `v` in Desmos.
  - *P0:* Moving starts (including negative `v₀`), `y`-intercepts, and changing-force `F–t` pulse area.
- **Links:** [Rocket Cart Lab](../rocket-cart-lab/index.html)

#### Day 4 — Thu, Jan 14, 2027
- **Title:** Castle Crash Lab: Stopping Time & Force
- **Type:** Lab (Graded 3D Studio — 10 pts: 6 guided + 4 Mastery Check)
- **DOK:** DOK 3
- **Standards:** HS-PS2-1, HS-PS2-3
- **Essential Question:** EQ2
- **Summary:** Crash a knight's cart into five barriers, measure force and stopping time, predict a sixth barrier (straw), keep the knight under the force limit, and complete the 5-question Mastery Check.
- **Differentiation:**
  - *P1–3:* Same impulse throughout; "twice the time → half the force" (multiply and halve only).
  - *P4–6:* Solve `F · Δt = m · v` for force, time, and speed; bounce comparison.
  - *P0:* Linearize `F` vs. `1/Δt` (slope = `|Δp|`), crush distance stops, and triangular `F–t` area.
- **Links:** [Castle Crash Lab](../castle-crash-lab/index.html)

#### Day 5 — Fri, Jan 15, 2027
- **Title:** Momentum & Impulse Checkpoint Quiz
- **Type:** Assessment
- **DOK:** DOK 3
- **Standards:** HS-PS2-1, HS-PS2-2
- **Essential Question:** EQ1
- **Summary:** Week 1 formative assessment covering momentum, impulse, `F–t` graphs, and stopping-time trade-offs with a brief practical calculation from student lab data.
- **Differentiation:**
  - *P1–3:* Guided formula box and visual rectangle `F–t` area.
  - *P4–6:* Standard `p`, `J`, and `F–t` items with Desmos.
  - *P0:* Multi-step bounce and piecewise `F–t` area items.
- **Links:** None yet

---

### Week 2: Operation Safe Heeler (Jan 19 – Jan 22, 2027)
> **No School:** Mon, Jan 18, 2027 — MLK Jr. Day

#### Day 6 — Tue, Jan 19, 2027
- **Title:** Project Launch: Operation Safe Heeler
- **Type:** Engineering
- **DOK:** DOK 3
- **Standards:** HS-PS2-3, HS-ETS1-1, HS-ETS1-2
- **Essential Question:** EQ2
- **Summary:** Launch the crash-attenuation barrier challenge to protect a rolling cart passenger.
- **Differentiation:**
  - *P1–3:* Guided material cost and crush-zone checklist.
  - *P4–6:* Constraint matrix and target stopping-time estimate.
  - *P0:* Force-limit optimization across barrier materials and depth.
- **Links:** [Operation Safe Heeler Website](../operation-safe-heeler.html) · [Crash Barriers Video](https://www.youtube.com/watch?v=w6CKltZfToY&t=61s)

#### Day 7 — Wed, Jan 20, 2027
- **Title:** Operation Safe Heeler: Prototype Blueprint
- **Type:** Engineering
- **DOK:** DOK 3
- **Standards:** HS-PS2-3, HS-ETS1-2
- **Essential Question:** EQ2
- **Summary:** Sketch, dimension, and justify your barrier crush zone before cutting materials.
- **Links:** None yet

#### Day 8 — Thu, Jan 21, 2027
- **Title:** Operation Safe Heeler: Barrier Build Day
- **Type:** Engineering
- **DOK:** DOK 3
- **Standards:** HS-PS2-3, HS-ETS1-2
- **Essential Question:** EQ2
- **Summary:** Hands-on construction and pre-testing of crash attenuation barriers.
- **Links:** None yet

#### Day 9 — Fri, Jan 22, 2027
- **Title:** Operation Safe Heeler: Crash Test Day
- **Type:** Engineering
- **DOK:** DOK 3
- **Standards:** HS-PS2-2, HS-PS2-3, HS-ETS1-2
- **Essential Question:** EQ2
- **Summary:** Official crash test day with slow-motion video capture to measure stopping times and impact forces.
- **Links:** [Operation Safe Heeler Results](../operation_safe_heeler_results.html)

---

### Week 3: Conservation of Momentum & Collisions (Jan 25 – Jan 29, 2027)

#### Day 10 — Mon, Jan 25, 2027 *(OHS Modified Day)*
- **Title:** Operation Safe Heeler: Engineering Debrief
- **Type:** Activity
- **DOK:** DOK 3
- **Standards:** HS-PS2-3, HS-ETS1-2
- **Essential Question:** EQ2
- **Summary:** Shortened Modified Day debrief comparing predicted vs. actual stopping force from crash test video.
- **Links:** None yet

#### Day 11 — Tue, Jan 26, 2027
- **Title:** Conservation of Momentum: 1D Explosions
- **Type:** Lab *(Legacy apps tagged for 2027 rebuild)*
- **DOK:** DOK 3
- **Standards:** HS-PS2-1, HS-PS2-2
- **Essential Question:** EQ3
- **Summary:** Investigate internal forces driving objects apart in 1D using momentum conservation simulations and hands-on recoil checks.
- **Differentiation:**
  - *P1–3:* Color-coded momentum bars balancing to zero.
  - *P4–6:* 1D conservation table + Desmos check for recoil velocity.
  - *P0:* Mass-ratio velocity derivation and momentum-transfer explanation.
- **Links:** [1D Lab Report Webapp](../physics-momentum-lab-report/index.html) · [Conservation Simulation](../conservation-of-momentum/index.html)

#### Day 12 — Wed, Jan 27, 2027
- **Title:** 2D Momentum & Vector Conservation Lab
- **Type:** Lab *(Legacy apps tagged for 2027 rebuild)*
- **DOK:** DOK 3
- **Standards:** HS-PS2-1, HS-PS2-2
- **Essential Question:** EQ3
- **Summary:** Analyze conservation of momentum in two dimensions by separating x and y velocity components.
- **Differentiation:**
  - *P1–3:* Focus on 1D direction balance and head-to-tail arrow sketches (no trig).
  - *P4–6:* Guided `(vₓ, vᵧ)` table with qualitative vector check.
  - *P0:* Full 2D component decomposition and vector-sum magnitude verification.
- **Links:** [2D Lab Report Webapp](../physics-2d-momentum-lab/index.html) · [Conservation Simulation](../conservation-of-momentum/index.html)

#### Day 13 — Thu, Jan 28, 2027
- **Title:** Collisions in 1D Lab (PhET Simulation)
- **Type:** Lab
- **DOK:** DOK 2
- **Standards:** HS-PS2-1, HS-PS2-2
- **Essential Question:** EQ3
- **Summary:** Collect mass and velocity trials for elastic bounces and stick-together inelastic collisions in PhET Collision Lab.
- **Links:** [PhET Collision Lab](https://phet.colorado.edu/sims/html/collision-lab/latest/collision-lab_all.html) *(planned: 1D Collisions Inquiry Studio)*

#### Day 14 — Fri, Jan 29, 2027
- **Title:** Elastic vs. Inelastic Collisions Demo & Sort
- **Type:** Activity
- **DOK:** DOK 2
- **Standards:** HS-PS2-2, HS-PS2-3
- **Essential Question:** EQ4
- **Summary:** Hands-on bouncy-ball vs. clay impact demos paired with collision classification sorting.
- **Links:** None yet

---

### Week 4: Collision Practice & Egg Drop Capstone (Feb 1 – Feb 5, 2027)

#### Day 15 — Mon, Feb 1, 2027
- **Title:** Collision Calculations Practice Studio
- **Type:** Practice
- **DOK:** DOK 2
- **Standards:** HS-PS2-2, HS-PS2-3
- **Essential Question:** EQ3, EQ4
- **Summary:** Scaffolded Desmos practice solving elastic, inelastic, and recoil momentum problems with direction signs.
- **Differentiation:**
  - *P1–3:* Worked rows, split boxes, and visual momentum bars.
  - *P4–6:* Standard stacked calculation ladder in Desmos.
  - *P0:* Combined momentum conservation + kinetic energy loss `%`.
- **Links:** None yet *(planned: Elastic & Inelastic Practice Studio)*

#### Day 16 — Tue, Feb 2, 2027
- **Title:** Project Launch: Egg Drop Challenge
- **Type:** Engineering
- **DOK:** DOK 2
- **Standards:** HS-PS2-2, HS-PS2-3, HS-ETS1-2
- **Essential Question:** EQ2, EQ4
- **Summary:** Review engineering constraints, material rules, and drop height. Use `g = 10 m/s²` to predict impact speed and momentum at landing.
- **Links:** None yet

#### Day 17 — Wed, Feb 3, 2027
- **Title:** Egg Drop: Engineering Build Day 1
- **Type:** Engineering
- **DOK:** DOK 3
- **Standards:** HS-PS2-3, HS-ETS1-2
- **Essential Question:** EQ2
- **Summary:** Hands-on construction of egg drop protection containers using approved materials.
- **Links:** None yet

#### Day 18 — Thu, Feb 4, 2027
- **Title:** Egg Drop: Build Day 2 & Readiness Check
- **Type:** Engineering
- **DOK:** DOK 3
- **Standards:** HS-PS2-3, HS-ETS1-2
- **Essential Question:** EQ2
- **Summary:** Finalize containers, pass weigh-in and dimension inspection, and record stopping-time predictions.
- **Links:** None yet

#### Day 19 — Fri, Feb 5, 2027
- **Title:** Egg Drop: Official Drop Test Day
- **Type:** Engineering
- **DOK:** DOK 3
- **Standards:** HS-PS2-2, HS-PS2-3, HS-ETS1-2
- **Essential Question:** EQ2, EQ4
- **Summary:** Test egg containers from the designated height and capture slow-motion impact video for force analysis.
- **Links:** None yet

---

### Week 5: Analysis, Review & Summative Assessment (Feb 8 – Feb 11, 2027)
> **No School:** Fri, Feb 12 & Mon, Feb 15, 2027 — Presidents' Day Weekend (Unit 5 begins Tue, Feb 16, 2027)

#### Day 20 — Mon, Feb 8, 2027 *(OHS Modified Day)*
- **Title:** Egg Drop Data Analysis & Failure Report
- **Type:** Activity
- **DOK:** DOK 3
- **Standards:** HS-PS2-3, HS-ETS1-2
- **Essential Question:** EQ2
- **Summary:** Shortened Modified Day analysis calculating impact impulse and force from drop video, or completing the Egg Drop Failure Report.
- **Links:** [Egg Drop Failure Report Template](https://docs.google.com/document/d/1Mi5dkZuzI04Ou9dw7aEPboi8WLXooDe6z8xcy3mED8k/edit?usp=sharing)

#### Day 21 — Tue, Feb 9, 2027
- **Title:** Impulse, Momentum & Collisions Review
- **Type:** Practice
- **DOK:** DOK 2
- **Standards:** HS-PS2-1, HS-PS2-2, HS-PS2-3
- **Essential Question:** EQ1–EQ4
- **Summary:** Forensics review stations covering `p = m · v`, `J = F · Δt`, `F–t` graphs, explosions, and elastic/inelastic collisions.
- **Links:** None yet

#### Day 22 — Wed, Feb 10, 2027
- **Title:** Unit 4 Summative Assessment
- **Type:** Assessment
- **DOK:** DOK 3
- **Standards:** HS-PS2-1, HS-PS2-2, HS-PS2-3, HS-ETS1-2
- **Essential Question:** EQ1–EQ4
- **Summary:** Summative test assessing NGSS HS-PS2-1, HS-PS2-2, HS-PS2-3, and HS-ETS1-2.
- **Links:** None yet

#### Day 23 — Thu, Feb 11, 2027
- **Title:** Unit 4 Portfolio Wrap & Bridge to Unit 5
- **Type:** Activity
- **DOK:** DOK 2
- **Standards:** HS-PS2-2, HS-PS3-2
- **Essential Question:** EQ3
- **Summary:** Finalize outstanding Unit 4 labs and bridge momentum collisions into Unit 5 microscopic particle motion and heat.
- **Links:** None yet
