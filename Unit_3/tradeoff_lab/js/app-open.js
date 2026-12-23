// Pulleys and Ramps Lab — the open lab (public site only): any load, any machine. One press records a lift,
// and the newest lifts stay in the tables and charts, so loads can be compared as well as machines.
window.OpenLab = function (lab) {
  const { FL, $, fmt, sim } = lab, Site = window.Site, KEEP = 8;
  const st = () => lab.st(), O = () => st().open || (st().open = { idea: 0, math: false });
  const reading = () => { const mc = lab.machine(), d = FL.ropeDist(st().rig, mc), F = FL.forceNeed(st().rig, mc); return { mc, d: FL.round(d, 2), F: FL.round(F, 1), W: Math.round(F * d), Fg: FL.weight(st().rig) }; };

  function record() {
    if (!sim.locked || lab.already()) return;
    const { mc, d, F, W } = reading();
    st().rows.push({ mach: mc.mach, set: mc.mach === 'pulley' ? mc.n : mc.L, m: st().rig.m, d, F, W });
    if (st().rows.length > KEEP) st().rows.shift();
    lab.save(true); lab.repaint();
  }

  function mathHTML() {
    const { mc, d, F, W, Fg } = reading(), { m, h } = st().rig, eq = Math.abs(F * d - W) < 1e-6 ? '=' : '≈';
    return FL.stackRows([
      ['F<sub>g</sub>', `m × g = ${m} × 10 = ${fmt(Fg)} N`],
      ['F', mc.mach === 'pulley' ? `F<sub>g</sub> ÷ ropes = ${fmt(Fg)} ÷ ${mc.n} = ${fmt(F)} N` : `F<sub>g</sub> × height ÷ length = ${fmt(Fg)} × ${h} ÷ ${fmt(d)} = ${fmt(F)} N`],
      ['W', `F × d = ${fmt(F)} × ${fmt(d)} ${eq} ${W} J`]
    ]) + `<p class="hint">Straight up, with no machine: ${fmt(Fg)} N × ${h} m = ${W} J.</p>`;
  }

  return {
    setup() {
      const s = st();
      document.body.classList.add('is-open');
      if (!s.open) { O(); s.rig.m = 20; }
      $('ctlLoad').hidden = false; $('btnLift').hidden = false;
      const show = () => { $('loadM').value = s.rig.m; $('loadVal').textContent = s.rig.m; };
      show();
      $('loadM').addEventListener('input', e => { s.rig.m = Number(e.target.value); show(); lab.resetLift(); lab.save(); lab.repaint(); });
      ['change', 'pointerup'].forEach(ev => $('loadM').addEventListener(ev, e => e.target.blur()));
      $('btnLift').addEventListener('click', () => { lab.resetLift(); sim.auto = true; });
    },
    // The curve shows once two lifts of this load are recorded
    graph: () => ({ curve: st().rows.filter(r => r.m === st().rig.m).length >= 2 }),
    paintRec(box) {
      const note = (cls, ico, big, small) => `<div class="callout ${cls}"><span class="ico">${ico}</span><div>${big}<small>${small}</small></div></div>`;
      if (lab.already()) box.innerHTML = note('callout-done', '✅', 'This lift is in your table.', 'Change the load or the machine, then lift again.');
      else if (!sim.locked) box.innerHTML = note('callout-info', '⬆️', 'Lift the load to the hold line.', 'Tap P or PULL, or press Lift it for me.');
      else {
        const { d, F, W } = reading();
        box.innerHTML = `<div class="open-read"><span class="c-d">d = ${fmt(d)} m</span><span class="c-F">F = ${fmt(F)} N</span><span class="c-W">W = ${W} J</span></div><button type="button" class="btn btn-green open-add" id="btnRecord">Add to my table</button>`;
        $('btnRecord').addEventListener('click', record);
      }
    },
    paintAsk(box) {
      const o = O(), n = Site.ideas.length;
      box.innerHTML = `<div class="open-idea"><b>Try this</b><p>${Site.ideas[o.idea % n]}</p><button type="button" class="chip" id="btnIdea">Another idea</button></div>
        <label class="open-math"><input type="checkbox" id="openMath" ${o.math ? 'checked' : ''}> Show the math</label>
        ${!o.math ? '' : sim.locked ? mathHTML() : '<p class="hint">Lift the load to see the math.</p>'}
        ${st().rows.length ? '<button type="button" class="chip open-clear" id="btnClear">Clear my table</button>' : ''}`;
      $('btnIdea').addEventListener('click', () => { o.idea = (o.idea + 1) % n; lab.save(); this.paintAsk(box); $('btnIdea').focus(); });
      $('openMath').addEventListener('change', e => { o.math = e.target.checked; lab.save(); this.paintAsk(box); $('openMath').focus(); });
      const c = $('btnClear');
      if (c) c.addEventListener('click', () => { st().rows.length = 0; lab.save(true); lab.repaint(); });
    }
  };
};
