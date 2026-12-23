// The public version of a studio: its start screen, and saving in this browser. It stands in for the studio's auth.js,
// so nothing here signs anyone in or sends anything anywhere. Used by the Unit 3 studios that publish to physicshero.net.
// The studio sets window.Site (js/site.public.js) and calls PublicLab.boot(Lab), where Lab has newState, validState,
// scoreState and start(state, cloud, profile). ?open and ?path=<id> skip the start screen, so either can be shared as a link.
(function () {
  const Site = window.Site;
  const esc = s => String(s).replace(/[&<>"]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const keyOf = id => `${Site.saveKey}_${id}`;

  function boot(Lab) {
    const host = document.getElementById('publicStart');
    const read = id => {
      try { const s = JSON.parse(localStorage.getItem(keyOf(id))); return Lab.validState(s) ? s : null; } catch (e) { return null; }
    };
    // How far along a saved path is, or null when it has not been started
    const doneOf = p => {
      const s = read(p.id);
      if (!s) return null;
      const vals = Object.values(Lab.scoreState(s, p.tier).progress);
      return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
    };

    function begin(id, tier) {
      const state = read(id) || Lab.newState();
      const cloud = { queueSave() { state.savedAt = Date.now(); try { localStorage.setItem(keyOf(id), JSON.stringify(state)); } catch (e) { /* storage blocked */ } } };
      host.hidden = true;
      // Refreshing the page comes back here, and the address can be shared
      const q = new URLSearchParams(location.search);
      q.delete('open'); q.delete('path'); q.set(id === 'open' ? 'open' : 'path', id === 'open' ? '1' : id);
      try { history.replaceState(null, '', `?${q}`); } catch (e) { /* opened as a file */ }
      Lab.start(state, cloud, { guest: true, name: '', period: null, tier, open: id === 'open', path: id });
      const where = document.getElementById('publicWhere');
      if (where) where.textContent = id === 'open' ? 'Open lab' : Site.paths.find(p => p.id === id).label;
    }

    function draw() {
      const paths = Site.paths.map(p => {
        const pct = doneOf(p);
        return `<div class="ps-row"><button type="button" class="ps-path" data-path="${p.id}"><strong>${esc(p.label)}</strong><span>${esc(p.about)}</span>${pct === null ? '' : `<em>Keep going: ${pct}% done</em>`}</button>${pct === null ? '' : `<button type="button" class="ps-over" data-over="${p.id}" aria-label="Start ${esc(p.label)} over">Start over</button>`}</div>`;
      }).join('');
      host.innerHTML = `<div class="ps-card">
        <a class="ps-home" href="../">PhysicsHero</a>
        <h1>${esc(Site.title)}</h1>
        <p class="ps-about">${esc(Site.about)}</p>
        ${Site.ideas ? `<button type="button" class="ps-open" id="btnOpenLab"><strong>Open lab</strong><span>${esc(Site.openAbout)}</span></button>` : ''}
        <h2>Guided lab${Site.paths.length > 1 ? ': choose a path' : ''}</h2>
        ${paths}
        <p class="ps-small">Free to use. No account. Your work stays in this browser.<br>For teachers: supports NGSS ${esc(Site.ngss)}.</p>
      </div>`;
      const icon = Object.assign(new Image(56, 56), { src: document.querySelector('link[rel=icon]').href, alt: '' });
      host.querySelector('h1').prepend(icon);
      const open = document.getElementById('btnOpenLab');
      if (open) open.addEventListener('click', () => begin('open', 'cp'));
      host.querySelectorAll('[data-path]').forEach(b => b.addEventListener('click', () => begin(b.dataset.path, Site.paths.find(p => p.id === b.dataset.path).tier)));
      // Asks once more on the button itself, because this erases work
      host.querySelectorAll('[data-over]').forEach(b => b.addEventListener('click', () => {
        if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Erase it?'; return; }
        try { localStorage.removeItem(keyOf(b.dataset.over)); } catch (e) { /* storage blocked */ }
        draw();
      }));
    }

    document.getElementById('btnStartMenu').addEventListener('click', () => { location.href = location.pathname; });
    const q = new URLSearchParams(location.search), path = Site.paths.find(p => p.id === q.get('path'));
    draw();
    if (path) begin(path.id, path.tier);
    else if (q.has('open') && Site.ideas) begin('open', 'cp');
    else host.hidden = false;
  }

  window.PublicLab = { boot };
})();
