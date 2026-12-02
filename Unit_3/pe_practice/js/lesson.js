// Potential Energy Practice — lesson parts, progression, and points across all 3 tiers.
// Periods 1–3 (conceptual), Periods 4–6 (cp), Period 0 (honors).
(function () {
  const PARTS = [
    { id: 'explore', name: '1. Energy Explorer', icon: '⚡', weight: 1 },
    { id: 'grav', name: '2. Gravity PE_g', icon: '🏗️', weight: 2 },
    { id: 'elastic', name: '3. Elastic PE_s', icon: '🏹', weight: 2 },
    { id: 'graphs', name: '4. Mix & Graphs', icon: '📊', weight: 2 },
    { id: 'quiz', name: 'Mastery Check', icon: '🏁', weight: 0 }
  ];
  const PART_POINTS = 6, QUIZ_POINTS = 4;
  const TOTAL_WEIGHT = PARTS.reduce((s, p) => s + p.weight, 0);

  const page = (id, kind, gen, title) => ({ id, kind, gen, title });

  const EXPLORE = [
    { id: 'e_predict', kind: 'predict', ungraded: true, title: 'Predict: 2× stretch' },
    page('e_bar_g', 'bar_drag', 'e_bar_g', 'Column Chart: 2× Height'),
    page('e_bar_s', 'bar_drag', 'e_bar_s', 'Column Chart: 2× Stretch')
  ];

  const GRAV = {
    conceptual: [
      page('g1', 'problem', 'g_eq_basic_c', '1. Weight & PEg (2 steps)'),
      page('g2', 'line_interact', 'g_line_read', '2. Read PEg vs. Height Line'),
      page('g3', 'bar_pick', 'g_bar_compare', '3. Compare PEg Columns'),
      page('g4', 'problem', 'g_eq_change_c', '4. Elevator Height Change')
    ],
    cp: [
      page('g1', 'problem', 'g_eq_basic', '1. Crane PEg Calculation'),
      page('g2', 'line_interact', 'g_line_slope', '2. Find Mass from Line Slope'),
      page('g3', 'scatter_plot', 'g_scatter_plot', '3. Compute & Plot Dot'),
      page('g4', 'problem', 'g_eq_find_h', '4. Find Coaster Height h'),
      page('g5', 'problem', 'g_eq_find_m', '5. Find Crate Mass m')
    ],
    honors: [
      page('g1', 'problem', 'g_eq_offworld', '1. Off-World Lander PEg'),
      page('g2', 'line_interact', 'g_line_planet', '2. Mystery Planet Gravity g'),
      page('g3', 'scatter_plot', 'g_scatter_plot', '3. Compute & Plot Dot'),
      page('g4', 'problem', 'g_eq_find_h', '4. Find Coaster Height h'),
      page('g5', 'problem', 'g_eq_datum_h', '5. Negative Reference Datum')
    ]
  };

  const ELASTIC = {
    conceptual: [
      page('s1', 'line_interact', 's_curve_read', '1. Read PEs vs. Stretch Curve'),
      page('s2', 'problem', 's_eq_basic_c', '2. Squaring & PEs (2 steps)'),
      page('s3', 'bar_drag', 's_bar_scale', '3. Stretch ×2 or ×3 Columns'),
      page('s4', 'problem', 's_cm_eq_c', '4. Convert cm → m & Solve')
    ],
    cp: [
      page('s1', 'line_interact', 's_curve_read', '1. Read PEs vs. Stretch Curve'),
      page('s2', 'problem', 's_eq_basic', '2. Slingshot PEs Calculation'),
      page('s3', 'problem', 's_cm_eq', '3. Bungee (cm → m) Calculation'),
      page('s4', 'line_interact', 's_fx_area', '4. Triangle Area Under F–x'),
      page('s5', 'problem', 's_eq_find_k', '5. Solve Stiffness k')
    ],
    honors: [
      page('s1', 'line_interact', 's_curve_compare', '1. Compare Two Spring Curves'),
      page('s2', 'problem', 's_cm_eq', '2. Bungee (cm → m) Calculation'),
      page('s3', 'line_interact', 's_fx_area', '3. Triangle Area Under F–x'),
      page('s4', 'problem', 's_eq_find_k', '4. Solve Stiffness k'),
      page('s5', 'problem', 's_eq_find_x_h', '5. Solve Stretch x with √')
    ]
  };

  const GRAPHS = {
    conceptual: [
      page('m1', 'bar_pick', 'm_bar_both', '1. Match PEg & PEs Columns'),
      page('m2', 'scatter_pick', 'm_scatter_stiff', '2. Stiffest Spring Scatterplot'),
      page('m3', 'shape_pick', 'm_shape_pick', '3. Straight Line vs. Curve'),
      page('m4', 'bar_drag', 'm_transfer_bar', '4. Pop-Up Toy Bar Match')
    ],
    cp: [
      page('m1', 'bar_pick', 'm_bar_both', '1. Match PEg & PEs Columns'),
      page('m2', 'scatter_pick', 'm_scatter_k', '2. Scatterplot Stiffness k'),
      page('m3', 'scatter_plot', 'm_curve_plot', '3. Plot Dot on PEs Curve'),
      page('m4', 'problem', 'm_transfer_eq', '4. Spring Pop-Up Max Height')
    ],
    honors: [
      page('m1', 'bar_pick', 'm_bar_both', '1. Match PEg & PEs Columns'),
      page('m2', 'line_interact', 'm_linearize_h', '2. Linearized PEs vs. x² Line'),
      page('m3', 'scatter_plot', 'm_curve_plot', '3. Plot Dot on PEs Curve'),
      page('m4', 'problem', 'm_transfer_h', '4. Solve Stretch to Hit Shelf')
    ]
  };

  function pages(partId, tier = 'cp') {
    const t = ['conceptual', 'cp', 'honors'].includes(tier) ? tier : 'cp';
    if (partId === 'explore') return EXPLORE;
    if (partId === 'grav') return GRAV[t];
    if (partId === 'elastic') return ELASTIC[t];
    if (partId === 'graphs') return GRAPHS[t];
    return [];
  }

  const partProgress = (st, id, tier) => {
    const p = st.parts[id];
    if (!p) return 0;
    if (p.done) return 1;
    const n = pages(id, tier).length;
    return n ? Math.min(1, (p.far || 0) / n) : 0;
  };

  function earnedPoints(st, tier) {
    const guided = PARTS.reduce((s, p) => s + (p.weight / TOTAL_WEIGHT) * PART_POINTS * partProgress(st, p.id, tier), 0);
    return guided + QUIZ_POINTS * ((st.quiz && st.quiz.best) || 0) / 100;
  }

  window.Lesson = { PARTS, PART_POINTS, QUIZ_POINTS, pages, partProgress, earnedPoints };
})();
