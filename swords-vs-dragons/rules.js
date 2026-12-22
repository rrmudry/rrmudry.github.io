/* Rules and AI for Swords vs. Dragons. No rendering here, so it also runs in Node for tests.
   Player 0 = swords (X), player 1 = dragons (O). */
(function (root) {
  'use strict';
  const LINES = [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  const pick = a => a[Math.floor(Math.random() * a.length)];

  function lineOf(cells, p) {
    for (const L of LINES) if (cells[L[0]] === p && cells[L[1]] === p && cells[L[2]] === p) return L;
    return null;
  }
  const empties = cells => { const r = []; for (let i = 0; i < 9; i++) if (cells[i] === null) r.push(i); return r; };

  // Shared by both simple modes: win now, else block, else null.
  function reflex(cells, p, legal, afterMove) {
    for (const who of [p, 1 - p]) {
      const hits = legal.filter(i => lineOf(afterMove(cells, i, who), who));
      if (hits.length) return pick(hits);
    }
    return null;
  }

  /* ---------- Classic ---------- */
  const Classic = {
    create: starter => ({ mode: 'classic', cells: Array(9).fill(null), turn: starter, n: 0 }),
    legal: s => empties(s.cells),
    apply(s, i) {
      const cells = s.cells.slice(); cells[i] = s.turn;
      return { mode: 'classic', cells, turn: 1 - s.turn, n: s.n + 1 };
    },
    result(s) {
      for (const p of [0, 1]) { const line = lineOf(s.cells, p); if (line) return { winner: p, line }; }
      return s.n === 9 ? { winner: null } : null;
    },
    search(s) {                                   // negamax, value for the player to move
      const r = this.result(s);
      if (r) return r.winner === null ? 0 : -(10 - s.n);
      let best = -99;
      for (const i of this.legal(s)) best = Math.max(best, -this.search(this.apply(s, i)));
      return best;
    },
    ai(s, level) {
      const legal = this.legal(s);
      const put = (c, i, w) => { const d = c.slice(); d[i] = w; return d; };
      if (level === 0) return Math.random() < 0.35 ? (reflex(s.cells, s.turn, legal, put) ?? pick(legal)) : pick(legal);
      if (level === 1) return reflex(s.cells, s.turn, legal, put) ?? pick(legal);
      // Perfect play. Among equal moves, prefer the one that leaves the most ways to go wrong.
      let best = -1e9, moves = [];
      for (const i of legal) {
        const t = this.apply(s, i);
        let v = -this.search(t) * 100;
        if (!this.result(t)) {
          const replies = this.legal(t);
          v += 50 * replies.filter(j => this.search(this.apply(t, j)) > 0).length / replies.length;
        }
        if (v > best + 1e-6) { best = v; moves = [i]; } else if (Math.abs(v - best) <= 1e-6) moves.push(i);
      }
      return pick(moves);
    },
  };

  /* ---------- Vanishing: three marks each, the fourth lifts the oldest ---------- */
  const LIMIT = 60;
  const Vanish = {
    create: starter => ({ mode: 'vanish', cells: Array(9).fill(null), q: [[], []], turn: starter, n: 0 }),
    legal: s => empties(s.cells),
    fading: s => s.q[s.turn].length === 3 ? s.q[s.turn][0] : null,
    apply(s, i) {
      const cells = s.cells.slice(), mine = s.q[s.turn].slice();
      let removed = null;
      if (mine.length === 3) { removed = mine.shift(); cells[removed] = null; }
      cells[i] = s.turn; mine.push(i);
      return { mode: 'vanish', cells, q: s.turn ? [s.q[0], mine] : [mine, s.q[1]], turn: 1 - s.turn, n: s.n + 1, removed };
    },
    result(s) {
      const p = 1 - s.turn, line = lineOf(s.cells, p);
      if (line) return { winner: p, line };
      return s.n >= LIMIT ? { winner: null } : null;
    },
    search(s, depth, a, b) {
      if (lineOf(s.cells, 1 - s.turn)) return -(100 + depth);
      if (!depth) return 0;
      for (const i of this.legal(s)) {
        const v = -this.search(this.apply(s, i), depth - 1, -b, -a);
        if (v > a) a = v;
        if (a >= b) break;
      }
      return a;
    },
    ai(s, level) {
      const legal = this.legal(s);
      if (level === 0 && Math.random() < 0.6) return pick(legal);
      if (s.n < 2 && level === 2) return s.cells[4] === null ? 4 : pick([0, 2, 6, 8]);
      const depth = level === 2 ? 8 : level === 1 ? 3 : 1;
      let best = -1e9, moves = [];
      for (const i of legal) {
        const v = -this.search(this.apply(s, i), depth - 1, -1e9, 1e9);
        if (v > best) { best = v; moves = [i]; } else if (v === best) moves.push(i);
      }
      return pick(moves);
    },
  };

  /* ---------- Quantum (Allan Goff, 2006) ----------
     Each move is a pair of linked ghost marks. When links close a loop, the OTHER player
     chooses where the last mark lands and the whole tangle becomes real.
     cells[i] = null | {p, n};  pairs = [{p, n, a, b}];  pending = {pair} while a loop waits. */
  const Quantum = {
    create: starter => ({ mode: 'quantum', cells: Array(9).fill(null), pairs: [], turn: starter, n: 0, pending: null }),
    legal(s) {
      if (s.pending) return [{ collapse: s.pending.a }, { collapse: s.pending.b }];
      const e = empties(s.cells);
      if (e.length === 1) return [{ a: e[0], b: e[0] }];
      const r = [];
      for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) r.push({ a: e[i], b: e[j] });
      return r;
    },
    connected(pairs, a, b) {
      let mask = 1 << a, grew = true;
      while (grew) {
        grew = false;
        for (const q of pairs) {
          const m = (1 << q.a) | (1 << q.b);
          if ((mask & m) && (mask & m) !== m) { mask |= m; grew = true; }
        }
      }
      return !!(mask & (1 << b));
    },
    // Where every tangled mark lands if the last pair settles on `square`.
    resolve(s, square) {
      const out = [{ sq: square, p: s.pending.p, n: s.pending.n }];
      const left = s.pairs.filter(q => q.n !== s.pending.n);
      for (let k = 0; k < out.length; k++) {
        for (let i = left.length - 1; i >= 0; i--) {
          const q = left[i];
          if (q.a === out[k].sq || q.b === out[k].sq) {
            out.push({ sq: q.a === out[k].sq ? q.b : q.a, p: q.p, n: q.n });
            left.splice(i, 1);
          }
        }
      }
      return { placed: out, left };
    },
    apply(s, m) {
      if (s.pending) {
        const { placed, left } = this.resolve(s, m.collapse), cells = s.cells.slice();
        for (const o of placed) cells[o.sq] = { p: o.p, n: o.n };
        return { mode: 'quantum', cells, pairs: left, turn: s.turn, n: s.n, pending: null, placed };
      }
      const n = s.n + 1;
      if (m.a === m.b) {
        const cells = s.cells.slice(); cells[m.a] = { p: s.turn, n };
        return { mode: 'quantum', cells, pairs: s.pairs, turn: 1 - s.turn, n, pending: null };
      }
      const pair = { p: s.turn, n, a: m.a, b: m.b };
      const loop = this.connected(s.pairs, m.a, m.b);
      return { mode: 'quantum', cells: s.cells, pairs: s.pairs.concat(pair), turn: 1 - s.turn, n, pending: loop ? pair : null };
    },
    result(s) {
      if (s.pending) return null;
      const best = [null, null], c = s.cells;
      for (const L of LINES) {
        const x = c[L[0]], y = c[L[1]], z = c[L[2]];
        if (!x || !y || !z || x.p !== y.p || y.p !== z.p) continue;
        const done = Math.max(x.n, y.n, z.n);
        if (!best[x.p] || done < best[x.p].done) best[x.p] = { done, line: L };
      }
      if (best[0] || best[1]) {
        const w = !best[1] || (best[0] && best[0].done < best[1].done) ? 0 : 1;
        return { winner: w, line: best[w].line, both: !!(best[0] && best[1]) };
      }
      return c.every(Boolean) ? { winner: null } : null;
    },
    rollout(s) {
      for (;;) {
        const r = this.result(s);
        if (r) return r.winner;
        if (s.pending) {
          const o = [this.apply(s, { collapse: s.pending.a }), this.apply(s, { collapse: s.pending.b })];
          const w = o.map(t => { const q = this.result(t); return !q ? 1 : q.winner === s.turn ? 2 : q.winner === null ? 1 : 0; });
          s = w[0] === w[1] ? pick(o) : w[0] > w[1] ? o[0] : o[1];
        } else {
          const e = empties(s.cells);
          if (e.length === 1) { s = this.apply(s, { a: e[0], b: e[0] }); continue; }
          const i = Math.floor(Math.random() * e.length);
          let j = Math.floor(Math.random() * (e.length - 1)); if (j >= i) j++;
          s = this.apply(s, { a: e[i], b: e[j] });
        }
      }
    },
    // Monte Carlo tree search. Call step() in slices so the animation never stalls.
    searcher(s) {
      const self = this;
      const node = (state, move, parent) => ({ state, move, parent, kids: null, w: 0, v: 0, r: self.result(state) });
      const rootNode = node(s, null, null);
      const grow = nd => { nd.kids = self.legal(nd.state).map(m => node(self.apply(nd.state, m), m, nd)); };
      grow(rootNode);
      return {
        step(iterations) {
          for (let k = 0; k < iterations; k++) {
            let nd = rootNode;
            while (nd.kids) {
              let best = null, bs = -1; const lg = Math.log(nd.v + 1);
              for (const c of nd.kids) {
                const u = c.v ? c.w / c.v + 0.9 * Math.sqrt(lg / c.v) : 1e3 + Math.random();
                if (u > bs) { bs = u; best = c; }
              }
              nd = best;
            }
            if (!nd.r && nd.v > 0) { grow(nd); nd = pick(nd.kids); }
            const win = nd.r ? nd.r.winner : self.rollout(nd.state);
            for (let q = nd; q; q = q.parent) {
              q.v++;
              if (q.parent) q.w += win === null ? 0.5 : win === q.parent.state.turn ? 1 : 0;
            }
          }
        },
        best: () => rootNode.kids.reduce((a, b) => (b.v > a.v ? b : a)).move,
      };
    },
    budget: [40, 500, 9000],
  };

  const api = { LINES, Classic, Vanish, Quantum };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Rules = api;
})(this);
