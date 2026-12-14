// Cars & Horsepower — Uncluttered High-School Mechanical Power Lab
// Pure data, multi-variant anti-guessing question banks, physics model, and scoring.
// Universal Module (browser window.CarBookPhysics + Node module.exports for Jest).

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CarBookPhysics = factory();
  }
})(typeof self !== 'undefined' ? self : this, function () {
  const TOTAL_PAGES = 8;
  const WATTS_PER_HP = 746;

  // Real-world automotive benchmarks (Step 6)
  const REAL_RIDES = [
    { id: 'horse', name: 'Draft Horse', hp: 1, blurb: '1 horsepower = 746 Watts — originally defined from the sustained output of a working draft horse.' },
    { id: 'kart', name: 'Go-Kart', hp: 10, blurb: 'A typical track go-kart produces around 10 hp (~7,460 W).' },
    { id: 'sedan', name: 'Everyday Sedan', hp: 150, blurb: 'A standard commuter sedan produces about 150 hp (~112,000 W).' },
    { id: 'racecar', name: 'Sports Car', hp: 400, blurb: 'A high-performance sports car produces 400 hp (~298,400 W).' }
  ];

  // Multi-variant question banks (3 fresh situations per check so random guessing cannot pass)
  const STEP_CHECKS = {
    p3: [
      {
        prompt: 'Which quantity increased when the sedan climbed the same 10 m hill faster?',
        options: [
          { id: 'ok', text: 'Power / Horsepower (increased from 10 hp to 20 hp)' },
          { id: 'w1', text: 'Vertical Work (total Joules to reach the summit)' },
          { id: 'w2', text: 'Both Work and Horsepower stayed unchanged' }
        ],
        explain: 'Same car and same height means constant Work (75,000 J). Climbing faster increases Power (P = W ÷ t).'
      },
      {
        prompt: 'An electric coupe drives up the same parking garage ramp in 8 s instead of 16 s. What changed?',
        options: [
          { id: 'w1', text: 'It did twice as much vertical Work against gravity.' },
          { id: 'ok', text: 'Its vertical Work stayed the same, and its Power doubled.' },
          { id: 'w2', text: 'Its Power dropped by half because it finished sooner.' }
        ],
        explain: 'Same car and same ramp height = same Work. Cutting time in half doubles Power.'
      },
      {
        prompt: 'Two identical pickup trucks climb the same steep driveway. Truck A takes 12 s; Truck B takes 6 s. What stayed the SAME?',
        options: [
          { id: 'w1', text: 'Their engine Power (hp)' },
          { id: 'w2', text: 'Their climb time (s)' },
          { id: 'ok', text: 'Their total vertical Work (J)' }
        ],
        explain: 'Because both trucks have the same mass and climb the same height, their vertical Work (W = m × g × h) is identical.'
      }
    ],
    p4: [
      {
        prompt: 'If a car climbs the exact same hill in HALF the time, what happens to its required Horsepower?',
        options: [
          { id: 'ok', text: 'It doubles (2× as much Horsepower).' },
          { id: 'w1', text: 'It stays the exact same.' },
          { id: 'w2', text: 'It drops by half (½ as much Horsepower).' }
        ],
        explain: 'Because P = W ÷ t, cutting time in half doubles the Power and Horsepower.'
      },
      {
        prompt: 'A rally car climbs a hill in 20 s using 15 hp. On the next run it climbs the same hill in 10 s (half the time). How much Horsepower does it use?',
        options: [
          { id: 'w1', text: '7.5 hp (half as much)' },
          { id: 'ok', text: '30 hp (twice as much)' },
          { id: 'w2', text: '15 hp (the exact same)' }
        ],
        explain: 'Half the climb time (20 s → 10 s) doubles the required Power (15 hp → 30 hp).'
      },
      {
        prompt: 'A hybrid sedan takes TWICE as long (20 s instead of 10 s) to climb the same hill. What happens to its Power output?',
        options: [
          { id: 'w1', text: 'Its Power doubles.' },
          { id: 'w2', text: 'Its Power stays the same.' },
          { id: 'ok', text: 'Its Power is cut in half (½×).' }
        ],
        explain: 'Taking twice as long to do the same Work cuts the Power rate in half (P = W ÷ t).'
      }
    ],
    p5: [
      {
        prompt: 'Why did the 2×-mass truck require 20 hp while the 1×-mass sedan needed only 10 hp for the same 10 s climb?',
        options: [
          { id: 'ok', text: 'Twice the mass requires twice the lifting Work, so climbing in the same time takes twice the Power.' },
          { id: 'w1', text: 'The truck climbed a shorter hill than the sedan.' },
          { id: 'w2', text: 'The truck finished the climb in half the time.' }
        ],
        explain: 'W = m × g × h: doubling mass doubles Work, so doing that Work in the same 10 s takes 2× Horsepower.'
      },
      {
        prompt: 'A camper van is loaded with gear until its total mass doubles (2×). To climb a highway pass in the same time as before, how does its needed Power change?',
        options: [
          { id: 'w1', text: 'It needs the exact same Power because the hill height did not change.' },
          { id: 'ok', text: 'It needs twice the Power (2×) because lifting 2× mass takes 2× Work.' },
          { id: 'w2', text: 'It needs half the Power (½×) because heavier cars roll faster.' }
        ],
        explain: 'Doubling mass doubles the Work needed to lift the van up the pass, which doubles the Power required for the same time.'
      },
      {
        prompt: 'An empty cargo van needs 40 hp to climb a hill in 15 s. A loaded van with TWICE the mass climbs the same hill in 15 s. How much Horsepower does the loaded van need?',
        options: [
          { id: 'w1', text: '20 hp' },
          { id: 'w2', text: '40 hp' },
          { id: 'ok', text: '80 hp' }
        ],
        explain: 'Twice the mass in the same time requires twice the Horsepower: 2 × 40 hp = 80 hp.'
      }
    ],
    p6: [
      {
        prompt: 'Which benchmark outputs the highest mechanical power (Watts & hp)?',
        options: [
          { id: 'w1', text: 'Draft Horse (1 hp)' },
          { id: 'w2', text: 'Go-Kart (10 hp)' },
          { id: 'w3', text: 'Everyday Sedan (150 hp)' },
          { id: 'ok', text: 'Sports Car (400 hp)' }
        ],
        explain: 'The Sports Car outputs 400 hp (~298,400 W), the tallest bar on the chart.'
      },
      {
        prompt: 'How many Go-Karts (10 hp each) equal the power of one Everyday Sedan (150 hp)?',
        options: [
          { id: 'w1', text: '1 Go-Kart' },
          { id: 'ok', text: '15 Go-Karts' },
          { id: 'w2', text: '40 Go-Karts' }
        ],
        explain: '150 hp ÷ 10 hp = 15 Go-Karts to match one Everyday Sedan.'
      },
      {
        prompt: 'About how many Watts equal 1 Horsepower (Draft Horse)?',
        options: [
          { id: 'w1', text: '10 Watts' },
          { id: 'w2', text: '100 Watts' },
          { id: 'ok', text: '746 Watts' }
        ],
        explain: 'By definition, 1 horsepower (hp) = 746 Watts.'
      }
    ]
  };

  // Step 7: 3 Mastery Check concepts, each with 3 fresh real-world variants
  const QUIZ = [
    [
      {
        prompt: 'Two identical sedans climb the same highway grade. Car A takes 20 s and Car B takes 10 s. Which car produced more mechanical Power?',
        options: [
          { id: 'ok', text: 'Car B — finishing the same climb in half the time requires twice the Power.' },
          { id: 'w1', text: 'Car A — taking longer requires more Power.' },
          { id: 'w2', text: 'Both cars produced the exact same Power.' }
        ],
        explain: 'Power is the rate of doing Work (P = W ÷ t). Doing the same Work in less time requires more Power.'
      },
      {
        prompt: 'Two identical motorcycles race up the same canyon road. Bike 1 reaches the top in 15 s; Bike 2 reaches the top in 30 s. Which bike had greater Power output?',
        options: [
          { id: 'w1', text: 'Bike 2 — it ran its engine for twice as long.' },
          { id: 'ok', text: 'Bike 1 — it did the same lifting Work in half the time.' },
          { id: 'w2', text: 'Both bikes had identical Power output.' }
        ],
        explain: 'Bike 1 climbed the same height in half the time, so it produced twice the Power.'
      },
      {
        prompt: 'Two identical cranes lift identical 1,000 kg engines to the same 5 m deck. Crane X takes 5 s; Crane Y takes 10 s. Which crane used more Power?',
        options: [
          { id: 'w1', text: 'Crane Y (10 s)' },
          { id: 'w2', text: 'Both cranes used the same Power' },
          { id: 'ok', text: 'Crane X (5 s)' }
        ],
        explain: 'Same load and same height = same Work. Crane X did it in half the time, so Crane X used twice the Power.'
      }
    ],
    [
      {
        prompt: 'Two identical sedans climb the exact same hill: Car A takes 20 s and Car B takes 10 s. How does their vertical lifting Work compare?',
        options: [
          { id: 'ok', text: 'Both cars did the exact same Work (same mass and same hill height).' },
          { id: 'w1', text: 'Car B did twice as much Work because it climbed faster.' },
          { id: 'w2', text: 'Car B did half as much Work because it took less time.' }
        ],
        explain: 'Vertical lifting Work (W = m × g × h) depends only on mass, gravity, and height — not time.'
      },
      {
        prompt: 'A forklift lifts a crate 3 m straight up in 4 s. Later it lifts an identical crate 3 m up in 8 s. Which lift did MORE vertical Work?',
        options: [
          { id: 'w1', text: 'The fast 4 s lift did more Work.' },
          { id: 'ok', text: 'Both lifts did the exact same Work.' },
          { id: 'w2', text: 'The slow 8 s lift did more Work.' }
        ],
        explain: 'Same crate weight and same 3 m height means the exact same Work (W = F_g × h) both times.'
      },
      {
        prompt: 'An SUV drives slowly up a 20 m parking ramp on Monday and drives briskly up the same 20 m ramp on Tuesday. How does Monday\'s Work compare to Tuesday\'s Work?',
        options: [
          { id: 'w1', text: 'Tuesday did more Work because the SUV was faster.' },
          { id: 'w2', text: 'Monday did more Work because it took longer.' },
          { id: 'ok', text: 'Monday and Tuesday did the exact same vertical Work.' }
        ],
        explain: 'Speed changes Power, not the vertical lifting Work needed to reach the same 20 m elevation.'
      }
    ],
    [
      {
        prompt: 'A loaded delivery truck has twice the mass of a compact car. If both climb the same hill in 10 s, how does the truck\'s required Horsepower compare?',
        options: [
          { id: 'ok', text: 'The truck needs twice as much Horsepower (2× mass → 2× Work → 2× Power).' },
          { id: 'w1', text: 'The compact car needs more Horsepower.' },
          { id: 'w2', text: 'Both vehicles need the exact same Horsepower.' }
        ],
        explain: 'Doubling mass doubles the lifting Work, so climbing in the same time requires twice the Horsepower.'
      },
      {
        prompt: 'An empty pickup truck uses 60 hp to climb a mountain grade in 12 s. When loaded to TWICE its mass, how much Horsepower does it need to climb the same grade in 12 s?',
        options: [
          { id: 'w1', text: '30 hp' },
          { id: 'ok', text: '120 hp' },
          { id: 'w2', text: '60 hp' }
        ],
        explain: 'Twice the mass in the same time requires twice the Horsepower: 2 × 60 hp = 120 hp.'
      },
      {
        prompt: 'A heavy school bus and a light sedan both climb a freeway overpass in 15 s. Which vehicle requires MORE mechanical Power?',
        options: [
          { id: 'w1', text: 'The light sedan' },
          { id: 'w2', text: 'Both require the exact same Power' },
          { id: 'ok', text: 'The heavy school bus' }
        ],
        explain: 'The heavier bus requires more lifting Work to climb the overpass, so it needs more Power to finish in 15 s.'
      }
    ]
  ];

  // Real physics: 750 kg vehicle climbing 10 m grade (g = 10 m/s²) -> W = 75,000 J
  function calcHorsepower(massKg, hillM, timeS) {
    const workJ = massKg * 10 * hillM;
    const watts = workJ / timeS;
    const hp = Math.round(watts / WATTS_PER_HP);
    return { workJ, watts, hp };
  }

  function scoreState(st) {
    let pts = 0;
    if (st.p1Done) pts += 1.0;
    if (st.p2Done) pts += 1.0;
    if (st.p3Done) pts += 1.5;
    if (st.p4Done) pts += 1.5;
    if (st.p5Done) pts += 1.5;
    if (st.p6Done) pts += 1.0;
    const qRight = (st.quizDone || []).filter(Boolean).length;
    pts += (qRight / QUIZ.length) * 2.5;
    pts = Math.min(10, Number(pts.toFixed(2)));
    const pct = Math.round((pts / 10) * 100);
    const complete = !!(st.p1Done && st.p2Done && st.p3Done && st.p4Done && st.p5Done && st.p6Done && qRight === QUIZ.length);
    return { points: pts, score: pct, complete, qRight };
  }

  return {
    TOTAL_PAGES,
    WATTS_PER_HP,
    REAL_RIDES,
    STEP_CHECKS,
    QUIZ,
    calcHorsepower,
    scoreState
  };
});
