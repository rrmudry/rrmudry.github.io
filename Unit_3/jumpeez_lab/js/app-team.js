// Jumpeez Pop-Up Energy Lab — team check-in and shared group data (class site only, because it uses the class roster).
(function () {
  const A = window.JLApp, Scene = window.Scene, Lesson = window.Lesson;

  // Import a lab group's shared Parts 1-4 data into the signed-in student's own state so they can
  // pick up right where the group left off and complete the Mastery Check individually.
  A.importGroupData = groupDoc => {
    if (!groupDoc || !groupDoc.sharedState || !A.state) return false;
    const src = JSON.parse(JSON.stringify(groupDoc.sharedState));
    const st = A.state;
    const clone = v => JSON.parse(JSON.stringify(v));
    if (src.setup && typeof src.setup === 'object') {
      st.setup = Object.assign(A.newState().setup, clone(src.setup));
    }
    if (src.prediction !== undefined) st.prediction = src.prediction;
    if (src.parts && typeof src.parts === 'object') {
      Lesson.PARTS.filter(p => p.id !== 'quiz').forEach(p => {
        if (src.parts[p.id]) st.parts[p.id] = Object.assign({ i: 0, far: 0, done: false }, clone(src.parts[p.id]));
      });
    }
    if (src.pg && typeof src.pg === 'object') st.pg = clone(src.pg);
    if (Array.isArray(src.trials)) st.trials = clone(src.trials);
    if (src.graph && typeof src.graph === 'object') st.graph = Object.assign({ plotted: 0, eAvg: null }, clone(src.graph));
    if (src.mysteries && typeof src.mysteries === 'object') st.mysteries = Object.assign({ A: null, B: null, C: null }, clone(src.mysteries));

    // Ensure the signed-in student is recorded in their own copy of groupMembers
    const myId = (A.cloud && A.cloud.studentId) || 'student';
    const myName = (A.profile && A.profile.name) || myId;
    if (!Array.isArray(st.setup.groupMembers)) st.setup.groupMembers = [];
    const hasMe = st.setup.groupMembers.some(m => m && (
      String(m.studentId || '').toLowerCase() === String(myId).toLowerCase() ||
      String(m.name || '').trim().toLowerCase() === String(myName).trim().toLowerCase()
    ));
    if (!hasMe && myName) {
      st.setup.groupMembers.push({ studentId: String(myId), name: myName, isPrimary: false, rosterVerified: true });
    }
    if (!st.pg.s_team) st.pg.s_team = {};
    st.pg.s_team.ok = true;
    st.quizOnly = false;
    st.importedFrom = {
      leaderId: String(groupDoc.leaderId || ''),
      leaderName: String(groupDoc.leaderName || ''),
      teamName: String(groupDoc.teamName || ''),
      at: Date.now()
    };

    // Jump straight to where the group left off (or Mastery Check if Parts 1-4 are done)
    const order = ['setup', 'measure', 'graph', 'predict'];
    const nextOpen = order.find(id => !(st.parts[id] && st.parts[id].done));
    if (!nextOpen) {
      st.current = 'quiz';
    } else {
      st.current = nextOpen;
      const pLen = Lesson.pages(nextOpen, A.tier).length;
      const curIdx = st.parts[nextOpen] ? (st.parts[nextOpen].i || 0) : 0;
      st.parts[nextOpen].i = Math.min(Math.max(0, curIdx), Math.max(0, pLen - 1));
      // If group hadn't moved past s_team yet, step to safety check
      if (nextOpen === 'setup' && st.parts.setup.i === 0) {
        st.parts.setup.i = 1;
        st.parts.setup.far = Math.max(st.parts.setup.far || 0, 1);
      }
    }

    A.ui.fb = null;
    if (A.enter) A.enter();
    A.save(true);
    if (A.render) A.render();
    return true;
  };

  function ensurePrimaryMember() {
    if (!Array.isArray(A.state.setup.groupMembers)) A.state.setup.groupMembers = [];
    const members = A.state.setup.groupMembers;
    const myId = (A.cloud && A.cloud.studentId) || (A.profile && A.profile.preview ? 'preview' : 'student');
    const myName = (A.profile && A.profile.name) || 'Signed-In Student';
    const idx = members.findIndex(m => m && (m.isPrimary || String(m.studentId).toLowerCase() === String(myId).toLowerCase()));
    if (idx === -1) {
      members.unshift({ studentId: String(myId), name: myName, isPrimary: true, rosterVerified: true });
    } else {
      members[idx].studentId = String(myId);
      members[idx].isPrimary = true;
      if (myName && myName !== 'Preview' && myName !== 'Guest') members[idx].name = myName;
    }
    return members;
  }

  function getRosterCandidates() {
    const dir = A.cloud && A.cloud.rosterDirectory;
    if (!dir) return [];
    const normList = arr => {
      const seen = new Set();
      const out = [];
      (arr || []).forEach(item => {
        const name = String(typeof item === 'string' ? item : (item && item.name) || '').trim();
        const key = name.toLowerCase();
        if (name && !seen.has(key)) { seen.add(key); out.push(name); }
      });
      return out;
    };
    const p = A.profile && A.profile.period;
    const useOwnPeriod = A.profile && (!A.profile.teacher || A.profile.simStudent) && !A.profile.preview && p !== null && p !== undefined && Array.isArray(dir[String(p)]) && dir[String(p)].length > 0;
    if (useOwnPeriod) return normList(dir[String(p)]);
    const all = [];
    Object.keys(dir).forEach(k => { if (Array.isArray(dir[k])) dir[k].forEach(st => all.push(st)); });
    return normList(all);
  }

  function populateSuggestions() {
    const dl = document.getElementById('classmateSuggestions');
    if (!dl) return;
    const members = ensurePrimaryMember();
    const myName = String((A.profile && A.profile.name) || '').trim().toLowerCase();
    const candidates = getRosterCandidates();
    dl.innerHTML = candidates
      .filter(name => {
        const low = name.toLowerCase();
        return low !== myName && !members.some(m => String(m.name || '').trim().toLowerCase() === low);
      })
      .map(name => `<option value="${A.esc(name)}"></option>`)
      .join('');
  }

  A.kinds.team = {
    enter: () => {
      ensurePrimaryMember();
      A.rec = { team: A.state.setup.team || '' };
      A.ui.teamStatus = '';
      if (A.cloud && A.cloud.onRosterReady) {
        A.cloud.onRosterReady(() => { if (A.page() && A.page().kind === 'team') populateSuggestions(); });
      }
      if (A.cloud && A.cloud.onGroupsReady) {
        A.cloud.onGroupsReady(() => { if (A.page() && A.page().kind === 'team') A.renderTask(); });
      }
    },
    scene: () => Scene.benchScene({ mode: 'jump', masses: 0, label: 'Team Check-In — Add Your Lab Group Members' }),
    task: () => {
      const members = ensurePrimaryMember();
      const myId = String((A.cloud && A.cloud.studentId) || '').toLowerCase();
      const myName = String((A.profile && A.profile.name) || '').trim().toLowerCase();
      const allGroups = (A.cloud && Array.isArray(A.cloud.periodGroups)) ? A.cloud.periodGroups : [];
      const otherGroups = allGroups.filter(g => g && String(g.leaderId || '').toLowerCase() !== myId);
      const matchedGroup = otherGroups.find(g => Array.isArray(g.memberNames) && g.memberNames.some(n => String(n || '').trim().toLowerCase() === myName));
      const fmtGroup = g => {
        const label = g.teamName ? `${g.teamName} (Lead: ${g.leaderName})` : `Lead: ${g.leaderName}`;
        return `${label} — ${g.trialsCount || 0}/5 trials · ${Number(g.guidedPoints || 0).toFixed(1)}/6 pts`;
      };
      let importBox = '';
      if (otherGroups.length > 0) {
        const matchHtml = matchedGroup
          ? `<div class="group-match-banner">
              <div><strong>🤝 Your group's lab data was found!</strong><div class="group-match-sub">${A.esc(fmtGroup(matchedGroup))}</div></div>
              <button type="button" class="btn-primary" id="btnImportMatched">📥 Load My Group's Data &amp; Continue ▶</button>
            </div>`
          : '';
        const opts = otherGroups.map(g => `<option value="${A.esc(g.id)}" ${matchedGroup && matchedGroup.id === g.id ? 'selected' : ''}>${A.esc(fmtGroup(g))}</option>`).join('');
        importBox = `<div class="group-import-box">
          ${matchHtml}
          <div class="group-picker-head"><strong>📥 Continuing from your lab group's Chromebook?</strong> <span>Load your group's measurements &amp; graph into your own account so you can pick up where your team left off and finish the Mastery Check on your own.</span></div>
          <div class="group-picker-row">
            <select id="selectPeriodGroup" aria-label="Choose your lab group">${opts}</select>
            <button type="button" class="btn-secondary" id="btnImportSelected">📥 Load Group Data ▶</button>
          </div>
        </div>`;
      }
      const chips = members.map((m, idx) => {
        const badge = m.isPrimary
          ? '<span class="member-badge lead">Lead</span>'
          : (m.rosterVerified ? '<span class="member-badge verified">✓ Roster</span>' : '');
        const rm = m.isPrimary ? '' : `<button type="button" class="member-rm" data-rm-idx="${idx}" aria-label="Remove ${A.esc(m.name)}">✕</button>`;
        return `<div class="member-chip ${m.isPrimary ? 'member-lead' : ''}"><span>${A.esc(m.name)}</span>${badge}${rm}</div>`;
      }).join('');
      const MAX_GROUP_SIZE = 6;
      const fullGroup = members.length >= MAX_GROUP_SIZE;
      const trackNote = A.profile && A.profile.period !== null && A.profile.period !== 'T' ? `Period ${A.profile.period} roster` : 'Class roster';
      return `${A.title('Team Check-In')}
        ${importBox}
        <p class="task-sub"><strong>Starting a new group?</strong> One Chromebook per lab group for Parts 1–4 (6 pts shared). Add every classmate at your table (max ${MAX_GROUP_SIZE}), and every member takes the <strong>Mastery Check (4 pts)</strong> individually.</p>
        <div class="team-checkin">
          <div class="rec-field">
            <div class="rec-field-head"><label for="rec_team">Team Name (optional)</label><span class="rec-field-sub">Shown on class showdown leaderboard</span></div>
            <div class="rec-field-inp"><input id="rec_team" type="text" maxlength="32" autocomplete="off" data-rec="team" placeholder="e.g. Lab Table 4 / Foam Rockets" value="${A.esc(A.rec.team || '')}"><span>🏷️</span></div>
          </div>
          <div class="team-members-head"><strong>Group Members</strong><span class="member-count">${members.length} / ${MAX_GROUP_SIZE} max</span></div>
          <div id="groupMembersList" class="member-chips">${chips}</div>
          <div class="add-teammate-row">
            <div class="rec-field" style="margin:0;">
              <div class="rec-field-head"><label for="inputTeammateName">Add Classmate (First &amp; Last Name)</label><span class="rec-field-sub">${trackNote}</span></div>
              <div class="rec-field-inp"><input id="inputTeammateName" type="text" list="classmateSuggestions" autocomplete="off" ${fullGroup ? 'disabled' : ''} placeholder="${fullGroup ? `Group limit (${MAX_GROUP_SIZE}) reached` : 'Start typing classmate\'s First & Last Name...'}"></div>
              <datalist id="classmateSuggestions"></datalist>
            </div>
            <button type="button" class="btn-secondary" id="btnAddTeammate" ${fullGroup ? 'disabled' : ''}>+ Add Classmate</button>
          </div>
          <div id="teammateLookupStatus" class="teammate-status" role="status">${A.ui.teamStatus || ''}</div>
        </div>
        ${A.actions('<button type="button" class="btn-primary" id="btnConfirmTeam">Confirm Team &amp; Continue ▶</button>')}
        <div class="quiz-only-box">
          <span><strong>Teammate taking only the Mastery Check?</strong> If another teammate already ran Parts 1–4 on your group’s Chromebook, jump straight to your individual 4-pt quiz.</span>
          <button type="button" class="btn-secondary" id="btnQuizOnly">🎯 Take My Individual Mastery Check (4 pts) ▶</button>
        </div>`;
    },
    bindTask: (pg, d) => {
      populateSuggestions();
      const allGroups = (A.cloud && Array.isArray(A.cloud.periodGroups)) ? A.cloud.periodGroups : [];
      const myId = String((A.cloud && A.cloud.studentId) || '').toLowerCase();
      const myName = String((A.profile && A.profile.name) || '').trim().toLowerCase();
      const matchedGroup = allGroups.find(g => g && String(g.leaderId || '').toLowerCase() !== myId && Array.isArray(g.memberNames) && g.memberNames.some(n => String(n || '').trim().toLowerCase() === myName));
      A.on('btnImportMatched', () => { if (matchedGroup) A.importGroupData(matchedGroup); });
      A.on('btnImportSelected', () => {
        const sel = document.getElementById('selectPeriodGroup');
        const chosen = sel && allGroups.find(g => g && g.id === sel.value);
        if (chosen) A.importGroupData(chosen);
      });
      const teamInp = document.getElementById('rec_team');
      if (teamInp) {
        teamInp.addEventListener('input', () => {
          A.rec.team = teamInp.value;
          A.state.setup.team = teamInp.value.trim();
        });
      }

      const addMember = () => {
        const inp = document.getElementById('inputTeammateName');
        const rawName = ((inp && inp.value) || '').trim();
        if (teamInp) A.state.setup.team = teamInp.value.trim();
        if (!rawName || rawName.length < 2) {
          A.ui.teamStatus = '<span class="status-warn">Enter your classmate\'s First &amp; Last Name first.</span>';
          return A.renderTask();
        }
        const members = ensurePrimaryMember();
        if (members.length >= 6) {
          A.ui.teamStatus = '<span class="status-warn">Group limit reached (max 6 members per group).</span>';
          return A.renderTask();
        }
        const candidates = getRosterCandidates();
        const norm = rawName.toLowerCase();

        if (candidates.length > 0) {
          let matches = candidates.filter(name => name.toLowerCase() === norm);
          if (!matches.length && norm.length >= 3) {
            matches = candidates.filter(name => name.toLowerCase().includes(norm));
          }
          if (!matches.length) {
            A.ui.teamStatus = `<span class="status-bad">✗ "${A.esc(rawName)}" was not found on the class roster. Pick a name from the dropdown list.</span>`;
            return A.renderTask();
          }
          if (matches.length > 1) {
            const list = matches.slice(0, 4).map(name => A.esc(name)).join(', ');
            A.ui.teamStatus = `<span class="status-warn">Multiple matches (${list}) — type their full First &amp; Last Name.</span>`;
            return A.renderTask();
          }
          const matchedName = matches[0];
          const exists = members.some(m => String(m.name || '').trim().toLowerCase() === matchedName.toLowerCase());
          if (exists) {
            A.ui.teamStatus = `<span class="status-warn">${A.esc(matchedName)} is already in your group.</span>`;
            return A.renderTask();
          }
          members.push({ name: matchedName, isPrimary: false, rosterVerified: true });
          A.ui.teamStatus = `<span class="status-ok">✓ Added ${A.esc(matchedName)}</span>`;
        } else {
          const exists = members.some(m => String(m.name || '').trim().toLowerCase() === norm);
          if (exists) {
            A.ui.teamStatus = `<span class="status-warn">${A.esc(rawName)} is already in your group.</span>`;
            return A.renderTask();
          }
          members.push({ name: rawName, isPrimary: false, rosterVerified: false });
          A.ui.teamStatus = `<span class="status-ok">✓ Added ${A.esc(rawName)}</span>`;
        }
        A.save();
        A.renderTask();
      };

      A.on('btnAddTeammate', addMember);
      const mateInp = document.getElementById('inputTeammateName');
      if (mateInp) {
        mateInp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); addMember(); } });
      }
      document.querySelectorAll('#taskCard [data-rm-idx]').forEach(btn => btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.rmIdx);
        const members = ensurePrimaryMember();
        if (members.length >= 6) {
          A.ui.teamStatus = '<span class="status-warn">Group limit reached (max 6 members per group).</span>';
          return A.renderTask();
        }
        if (idx > 0 && idx < members.length) {
          if (teamInp) A.state.setup.team = teamInp.value.trim();
          members.splice(idx, 1);
          A.ui.teamStatus = '';
          A.save();
          A.renderTask();
        }
      }));
      A.on('btnConfirmTeam', () => {
        ensurePrimaryMember();
        if (teamInp) A.state.setup.team = teamInp.value.trim();
        else A.state.setup.team = (A.rec.team || A.state.setup.team || '').trim();
        A.state.quizOnly = false;
        d.ok = true;
        A.ui.fb = null;
        A.save(true);
        A.advance();
      });
      A.on('btnQuizOnly', () => {
        ensurePrimaryMember();
        if (teamInp) A.state.setup.team = teamInp.value.trim();
        else A.state.setup.team = (A.rec.team || A.state.setup.team || '').trim();
        A.state.quizOnly = true;
        A.ui.fb = null;
        A.save(true);
        A.openPart('quiz');
      });
    }
  };
})();
