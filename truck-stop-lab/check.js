/* Truck Stop Lab: points and the Mastery Check. No page code, so it can be tested on its own.
   10 points: 6 for the lab steps, earned a little at a time, and 4 for the best Mastery Check.
   Every answer is something the student sets on a picture, with the numbers on the picture. */
(function (root) {
const pick = a => a[Math.floor(Math.random() * a.length)], r1 = n => Math.round(n * 10) / 10, N = n => n.toLocaleString('en-US');
/* ---------- points ---------- */
function guided(s) {
  if (s.step >= 6) return 6;
  const d = s.d || {}, ties = (d.ties || []).length;
  return Math.min(6, .2 * s.E.length + (s.step >= 2 ? .5 : 0) + .25 * s.L.length + .3 * Math.min(5, ties) + (d.named || s.step >= 5 ? .5 : 0) + .5 * Math.min(3, s.step === 5 ? d.top || 0 : 0));
}
const newRec = () => ({ guided: 0, best: 0, attempts: [], last: null, lock: 0, tries: {}, time: {} });
function mergeRec(a, b) { // the better of two records, so points never go down
  if (!a || !b) return { ...newRec(), ...(a || b || {}) };
  const more = (a.attempts || []).length >= (b.attempts || []).length ? a : b;
  return { ...newRec(), ...more, guided: Math.max(a.guided || 0, b.guided || 0), best: Math.max(a.best || 0, b.best || 0) };
}
function score(rec, s) {
  const t = Object.values(rec.tries), g = r1(rec.guided), pts = Math.min(10, r1(rec.guided + rec.best / 100 * 4)), sec = {};
  Object.entries(rec.time).forEach(([k, v]) => { sec['step' + k] = Math.round(v); });
  return { points: pts, percentage: Math.round(pts * 10), guided: g, quizBest: rec.best, attempts: rec.attempts, seconds: sec, tries: rec.tries,
    minutes: r1(Object.values(rec.time).reduce((a, b) => a + b, 0) / 60), firstTry: t.length ? Math.round(t.filter(x => x.first).length / t.length * 100) : 0,
    done: { trials: s.step > 2, ties: s.step > 3, rule: s.step > 4, predictions: s.step > 5, quiz: rec.best >= 75 } };
}
/* ---------- questions ---------- */
const TIES = [[60, 4, 30], [40, 6, 80], [90, 2, 30], [50, 4, 20], [80, 3, 40]], CARTS = [];
for (const v of [1, 2, 3, 4, 5, 6]) for (const u of [1, 2, 3, 4, 5, 6]) for (const w of [1, 2, 3, 4, 5, 6]) {
  const c = [[10, v], [20, u], [30, w]], p = c.map(x => x[0] * x[1]), o = [0, 1, 2].sort((a, b) => p[a] - p[b]);
  const gap = Math.min(p[o[1]] - p[o[0]], p[o[2]] - p[o[1]]), byV = [0, 1, 2].sort((a, b) => c[a][1] - c[b][1]);
  // the order never matches "lightest first" or "slowest first", so one number alone gives a wrong answer
  if (gap >= 10 && new Set([v, u, w]).size === 3 && o.join() !== '0,1,2' && o.join() !== byV.join()) CARTS.push(c);
}
function build() {
  const [m, v, n] = pick(TIES), q = [{ id: 'match', title: 'Two sleds', ask: 'Give the bottom sled the same momentum as the top sled.', min: 1, max: 12, unit: 'm/s', d: [m, v, n], ans: m * v / n, tol: 0,
    right: [`Top p = ${m} kg × ${v} m/s = ${m * v} kg·m/s`, `Bottom p = ${n} kg × ${m * v / n} m/s = ${m * v} kg·m/s`], why: 'Mass × speed has to match.' }];
  const c = pick(CARTS).map(x => [...x]).sort(() => Math.random() - .5), o = [0, 1, 2].sort((a, b) => c[a][0] * c[a][1] - c[b][0] * c[b][1]);
  q.push({ id: 'order', title: 'Three carts, same brakes', ask: 'Tap the carts in order: first to stop, second, last.', d: c.flat(), order: 1, ans: o.join(''),
    right: o.map(i => `Cart ${'ABC'[i]}: ${c[i][0]} kg × ${c[i][1]} m/s = ${c[i][0] * c[i][1]} kg·m/s`), why: 'The least momentum stops first.' });
  const [a, b] = pick([[5, 4], [10, 3], [5, 8], [10, 5], [8, 5], [5, 6]]);
  q.push({ id: 'graph', title: 'A new cart', ask: 'Slide the marker to where this cart belongs on the line.', min: 0, max: 60, d: [a, b], ans: a * b, tol: 2,
    right: [`p = ${a} kg × ${b} m/s = ${a * b} kg·m/s`, `Time to stop: ${a * b / 10} s`], why: 'Find the momentum first. Then find it along the bottom.' });
  const T = pick([4, 6]), [mw, vw, k] = pick([['The same mass', 'Twice the speed', 2], ['The same mass', 'Half the speed', .5], ['Twice the mass', 'Half the speed', 1], ['Twice the mass', 'The same speed', 2]]);
  q.push({ id: 'change', title: 'Same truck, new trip', ask: 'How long will the second trip take to stop? Set the bottom clock.', min: 1, max: 16, unit: 's', d: [T, mw, vw], ans: T * k, tol: 0,
    right: [`Time to stop: ${T * k} s`], why: k === 2 ? 'Twice the momentum takes twice the time.' : k === 1 ? 'Double and half cancel out. The momentum is the same, so the time is the same.' : 'Half the momentum takes half the time.' });
  const u = pick([4, 5, 6, 8]), t = pick([3, 4, 5]);
  q.push({ id: 'motion', title: 'A sliding puck', ask: 'From our motion unit: with no net force, the speed stays the same. Put the flag where the puck will be at the time shown.', min: 0, max: 40, d: [u, t], ans: u * t, tol: 0,
    right: [`d = ${u} m/s × ${t} s = ${u * t} m`], why: 'Distance is speed × time.' });
  return q;
}
const ok = (q, a) => a !== null && a !== undefined && (q.order ? a === q.ans : Math.abs(a - q.ans) <= q.tol);
const said = (q, a) => a === null || a === undefined ? 'nothing' : q.order ? [...a].map(i => 'ABC'[i]).join(', ') : q.id === 'graph' ? `${a} kg·m/s` : q.id === 'motion' ? `${a} m` : `${a} ${q.unit}`;
function grade(items, ans) {
  const rows = items.map((q, i) => ({ id: q.id, title: q.title, ok: ok(q, ans[i]), said: said(q, ans[i]), right: q.right, why: q.why })), n = rows.filter(r => r.ok).length;
  return { score: n, total: rows.length, pct: Math.round(n / rows.length * 100), rows };
}
/* ---------- pictures: v is the slider value, or null before it is touched ---------- */
const tx = (x, y, s, t, o = '') => `<text x="${x}" y="${y}" font-size="${s}" ${o}>${t}</text>`, mid = 'text-anchor="middle"', ink = '#1d2226';
const arrow = (x, y, len, col) => len < 2 ? '' : `<path d="M${x} ${y}h${len}" stroke="${col}" stroke-width="12"/><path d="M${x + len - 2} ${y - 17}l26 17l-26 17z" fill="${col}"/>`;
const sled = (y, m, v, col, name) => tx(30, y - 88, 30, name, `fill="${col}"`) + `<rect x="60" y="${y - 70}" width="150" height="66" rx="8" fill="${col}"/><path d="M40 ${y + 12}H214q26 0 26 -30M80 ${y - 4}v16M190 ${y - 4}v16" fill="none" stroke="${ink}" stroke-width="8"/>` + tx(135, y - 26, 34, m + ' kg', mid + ' fill="#fff"') + arrow(262, y - 36, v * 30, col) + tx(262 + v * 30 + 38, y - 24, 34, v + ' m/s');
const cart = (y, m, v, name, badge) => `<rect x="110" y="${y - 74}" width="150" height="60" rx="6" fill="#0a63b8"/><circle cx="145" cy="${y}" r="15" fill="${ink}"/><circle cx="225" cy="${y}" r="15" fill="${ink}"/>` + tx(48, y - 26, 48, name, mid) + tx(185, y - 33, 32, m + ' kg', mid + ' fill="#fff"') + arrow(280, y - 42, v * 36, '#0a63b8') + tx(280 + v * 36 + 38, y - 30, 34, v + ' m/s') + (badge ? `<circle cx="740" cy="${y - 42}" r="34" fill="#f39a1f"/>` + tx(740, y - 29, 38, badge, mid) : '');
const clock = (y, t, a, b, col) => tx(60, y - 20, 34, a, `fill="${col}"`) + tx(60, y + 26, 34, b, `fill="${col}"`) + `<rect x="430" y="${y - 72}" width="290" height="118" rx="12" fill="${ink}"/>` + tx(575, y + 14, 70, t, mid + ' fill="#fff"');
function draw(q, v) {
  const d = q.d; let h = '';
  if (q.id === 'match') h = sled(200, d[0], d[1], '#6b3fa0', 'Top sled') + sled(430, d[2], v ?? q.min, '#0b6e6e', 'Bottom sled');
  if (q.id === 'order') h = [0, 1, 2].map(i => cart(150 + i * 165, d[i * 2], d[i * 2 + 1], 'ABC'[i], v && v.includes(i) ? v.indexOf(i + '') + 1 : '')).join('');
  if (q.id === 'graph') {
    const X = p => 100 + p * 11, Y = t => 470 - t * 48;
    for (let p = 0; p <= 60; p += 10) h += `<path d="M${X(p)} 182V470" stroke="#d6d0bb" stroke-width="2"/>` + tx(X(p), 500, 24, p, mid);
    for (let t = 0; t <= 6; t++) h += `<path d="M100 ${Y(t)}H760" stroke="#d6d0bb" stroke-width="2"/>` + tx(86, Y(t) + 8, 24, t, 'text-anchor="end"');
    h += `<path d="M100 182V470H760" fill="none" stroke="${ink}" stroke-width="3"/><path d="M100 470L760 182" stroke="${ink}" stroke-width="4"/>` + tx(430, 540, 26, 'Momentum (kg·m/s)', mid) + `<text transform="translate(40 330) rotate(-90)" font-size="26" ${mid}>Time to stop (s)</text>`;
    const p = v ?? 0; h += `<path d="M100 ${Y(p / 10)}H${X(p)}V470" fill="none" stroke="#f39a1f" stroke-width="6"/><circle cx="${X(p)}" cy="${Y(p / 10)}" r="15" fill="#f39a1f" stroke="${ink}" stroke-width="4"/>`;
    h += `<g transform="translate(60 14)">${cart(100, d[0], d[1], '', '')}</g>`;
  }
  if (q.id === 'change') h = tx(60, 90, 36, 'First trip') + clock(190, d[0] + ' s', 'Stopped in', d[0] + ' seconds', ink) + tx(60, 330, 36, 'Second trip') + clock(430, v === null ? '?' : v + ' s', d[1], d[2], '#0a63b8');
  if (q.id === 'motion') {
    const X = m => 60 + m * 17, f = v ?? 0;
    h = `<rect x="40" y="330" width="720" height="46" fill="#cfe6f2"/>`; for (let m = 0; m <= 40; m++) h += `<path d="M${X(m)} 376v${m % 5 ? 14 : 28}" stroke="${ink}" stroke-width="${m % 5 ? 2 : 4}"/>` + (m % 5 ? '' : tx(X(m), 434, 26, m, mid));
    h += tx(400, 480, 28, 'Distance (m)', mid) + `<ellipse cx="60" cy="316" rx="26" ry="13" fill="${ink}"/>` + arrow(60, 270, d[0] * 16, '#0a63b8') + tx(60 + d[0] * 16 + 36, 282, 36, d[0] + ' m/s') + tx(400, 80, 36, 'Net force = 0 N', mid) + tx(400, 140, 44, `Time = ${d[1]} s`, mid) + `<path d="M${X(f)} 340V180l70 26l-70 26" fill="#d8261c" stroke="#d8261c" stroke-width="5"/>`;
  }
  return h;
}
root.TSCheck = { guided, newRec, mergeRec, score, build, ok, grade, draw, CARTS, TIES };
if (typeof module !== 'undefined') module.exports = root.TSCheck;
})(typeof window !== 'undefined' ? window : globalThis);
