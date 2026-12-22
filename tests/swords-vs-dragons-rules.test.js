// node tests/swords-vs-dragons-rules.test.js
const assert = require('assert');
const { Classic, Vanish, Quantum } = require('../swords-vs-dragons/rules.js');
const rnd = a => a[Math.floor(Math.random() * a.length)];

// Classic: the Master level never loses, exhaustively against every reply.
let games = 0;
const walk = (s, me) => {
  const r = Classic.result(s);
  if (r) { games++; assert(r.winner !== 1 - me, 'Master lost'); return; }
  if (s.turn === me) return walk(Classic.apply(s, Classic.ai(s, 2)), me);
  for (const i of Classic.legal(s)) walk(Classic.apply(s, i), me);
};
walk(Classic.create(0), 0); walk(Classic.create(0), 1);
console.log('classic: master unbeaten in', games, 'games');

// Vanishing: never more than three marks each; strong beats weak; thinking stays quick.
let w = [0, 0, 0], slow = 0;
for (let g = 0; g < 40; g++) {
  let s = Vanish.create(g % 2), r;
  while (!(r = Vanish.result(s))) {
    const t = Date.now();
    s = Vanish.apply(s, Vanish.ai(s, s.turn === 0 ? 2 : 1));
    slow = Math.max(slow, Date.now() - t);
    for (const p of [0, 1]) assert(s.cells.filter(c => c === p).length === s.q[p].length && s.q[p].length <= 3);
  }
  w[r.winner ?? 2]++;
}
console.log('vanish: master/adept/draw', w, 'slowest move', slow, 'ms');
assert(w[0] > w[1]);

// Quantum: a known loop. X1 in 0+1, O2 in 1+2, X3 in 2+0 closes it, and O chooses.
let s = Quantum.create(0);
for (const m of [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 0, b: 2 }]) s = Quantum.apply(s, m);
assert(s.pending && s.turn === 1);
const c = Quantum.apply(s, { collapse: 0 });
assert.deepStrictEqual(c.cells.slice(0, 3), [{ p: 0, n: 3 }, { p: 0, n: 1 }, { p: 1, n: 2 }]);
assert(c.turn === 1 && !c.pairs.length);
// The same pair played twice is also a loop.
s = Quantum.apply(Quantum.apply(Quantum.create(0), { a: 3, b: 4 }), { a: 3, b: 4 });
assert(s.pending);
// When both sides complete a line, the lower highest-number wins.
const both = { cells: [[0, 1], [0, 3], [0, 7], [1, 2], [1, 4], [1, 6]].map(([p, n]) => ({ p, n })).concat([null, null, null]), pairs: [], pending: null };
assert(Quantum.result(both).winner === 1 && Quantum.result(both).both);
for (let g = 0; g < 3000; g++) {           // random games always finish and stay consistent
  let q = Quantum.create(g % 2), r, k = 0;
  while (!(r = Quantum.result(q))) {
    q = Quantum.apply(q, rnd(Quantum.legal(q))); assert(++k < 20);
    for (const p of q.pairs) assert(!q.cells[p.a] && !q.cells[p.b], 'ghost on a settled tile');
  }
}
w = [0, 0, 0]; slow = 0;
for (let g = 0; g < 20; g++) {
  let q = Quantum.create(g % 2), r;
  while (!(r = Quantum.result(q))) {
    const t = Date.now(), S = Quantum.searcher(q);
    S.step(Quantum.budget[q.turn === 0 ? 2 : 0]); q = Quantum.apply(q, S.best()); slow = Math.max(slow, Date.now() - t);
  }
  w[r.winner ?? 2]++;
}
console.log('quantum: master/novice/draw', w, 'slowest search', slow, 'ms');
assert(w[0] > w[1]);
console.log('ALL PASS');
