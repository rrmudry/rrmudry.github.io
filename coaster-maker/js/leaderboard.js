// Coaster Forge 3D — the class leaderboard dialog (class site only).
(function () {
  const $ = id => document.getElementById(id);

  async function open(cloud) {
    $('lbBody').innerHTML = '<p class="lb-empty">Loading class rankings…</p>';
    $('leaderDialog').showModal();
    if (!cloud || typeof cloud.fetchLeaderboard !== 'function') {
      $('lbBody').innerHTML = '<p class="lb-empty">Sign in with your school account to view the Class Leaderboard.</p>';
      return;
    }
    const rows = await cloud.fetchLeaderboard();
    if (!rows.length) {
      $('lbBody').innerHTML = '<p class="lb-empty">No certified coasters yet — pass Contract #1 to claim #1 on the board!</p>';
      return;
    }
    const myId = cloud.prof ? cloud.prof.studentId : '';
    $('lbBody').innerHTML = `
      <table class="lb-table">
        <thead><tr><th>#</th><th>Engineer</th><th>Per</th><th>Stars</th><th>Points</th><th>Thrill</th></tr></thead>
        <tbody>
          ${rows.map((r, i) => `
            <tr class="${r.student_id === myId ? 'lb-me' : ''}">
              <td>${i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1}</td>
              <td>${escapeHtml(r.display_name || 'Engineer')}</td>
              <td>${escapeHtml(r.period ? 'P' + r.period : '—')}</td>
              <td>${Number(r.stars) || 0} ★</td>
              <td><strong>${Number(r.engineering_points) || 0}</strong></td>
              <td>${Number(r.best_thrill) || 0}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  window.CoasterBoard = { open };
})();
