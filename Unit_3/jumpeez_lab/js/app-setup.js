// Jumpeez Pop-Up Energy Lab — Part 1: Setup (safety check, team name + rivet/washer/Jumpee masses, prediction).
(function () {
  const A = window.JLApp, JL = window.JL, Scene = window.Scene;

  const CHECKS = [
    'Place the Jumpee flat on the desk right beside 2 meter sticks stacked vertically end-to-end (0 cm on the desk, up to 200 cm).',
    'Slide the washers onto the aluminum pop rivet in the foam head so nothing wobbles off mid-air.',
    'Keep faces and eyes clear above the Jumpee before launching.'
  ];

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

  A.kinds.safety = {
    scene: () => Scene.benchScene({ mode: 'jump', masses: 1, label: 'Lab Setup: Foam Head + Rivet + Washers + 2 Meter Sticks' }),
    task: () => {
      const saf = A.state.setup.safety || [false, false, false];
      const all = saf.every(Boolean);
      const list = CHECKS.map((txt, i) => `<label class="check-row"><input type="checkbox" data-saf="${i}" ${saf[i] ? 'checked' : ''}><span>${txt}</span></label>`).join('');
      return `${A.title('Check off your lab bench & hardware setup')}
        <div class="task-body"><p>Confirm these three steps with your team before measuring:</p><div class="check-list">${list}</div></div>
        ${A.actions(all ? A.nextBtn() : '<button type="button" class="btn-primary" disabled>Check all 3 boxes first</button>')}`;
    },
    bindTask: () => {
      document.querySelectorAll('#taskCard [data-saf]').forEach(cb => cb.addEventListener('change', () => {
        A.state.setup.safety[Number(cb.dataset.saf)] = cb.checked;
        A.save(); A.renderTask();
      }));
    }
  };

  A.kinds.baseline = {
    enter: () => {
      const s = A.state.setup;
      A.rec = {
        team: s.team || '',
        m_jumpee_g: s.m_jumpee_g !== null && s.m_jumpee_g !== undefined ? JL.fmt(s.m_jumpee_g) : '',
        m_screw_g:  s.m_screw_g  !== null && s.m_screw_g  !== undefined ? JL.fmt(s.m_screw_g)  : '',
        m_washer_g: s.m_washer_g !== null && s.m_washer_g !== undefined ? JL.fmt(s.m_washer_g) : '',
        m_base_g:   s.m_base_g   !== null && s.m_base_g   !== undefined ? JL.fmt(s.m_base_g)   : ''
      };
    },
    scene: () => Scene.benchScene({ mode: 'jump', masses: 1, label: 'Record Known Masses: Jumpee, Rivet & 1 Washer (grams)' }),
    task: (pg, d) => {
      const done = !!d.ok;
      const fields = `<div class="rec-grid">
        ${A.recInput('m_jumpee_g', 'Bare Jumpee mass', 'g', 'Foam head + mesh only')}
        ${A.recInput('m_screw_g',  'Rivet mass', 'g', 'Aluminum pop rivet')}
        ${A.recInput('m_washer_g', '1 Washer mass', 'g', 'Mass of one washer')}
        ${A.recInput('m_base_g',   'Base mass (Jumpee + Rivet)', 'g', '0 washers on head', 'rec-mass')}
      </div>`;
      const teamBadge = A.state.setup.team ? `Team <strong>${A.esc(A.state.setup.team)}</strong> — ` : '';
      return `${A.title('Record your Jumpee, rivet & washer masses')}
        <p class="task-sub">Enter the given mass (in grams) for your Jumpee, rivet, and 1 washer, then add Jumpee + Rivet for your base mass. Later, you will subtract this base mass to find your mystery objects!</p>
        ${fields}
        ${done ? A.okNote(`${teamBadge}Base (Jumpee + Rivet) = ${JL.fmt(A.state.setup.m_base_g, 2)} g, 1 Washer = ${JL.fmt(A.state.setup.m_washer_g, 2)} g.`) : A.fbHTML()}
        ${A.actions(done ? `<button type="button" class="btn-secondary" id="btnCheckBase">Update Masses</button>${A.nextBtn()}` : '<button type="button" class="btn-primary" id="btnCheckBase">Save Hardware Masses</button>')}
        ${done ? '' : A.hintsHTML(['Add your bare Jumpee mass + rivet mass to get Base mass (0 washers).'])}`;
    },
    bindTask: (pg, d) => {
      const submit = () => {
        const res = JL.auditSetup(A.rec);
        A.recordTry('s_base', res.ok);
        if (!res.ok) {
          A.recordMistake(res.mistake);
          A.ui.fb = { retry: true, msg: res.msg };
          return A.renderTask();
        }
        Object.assign(A.state.setup, res.data);
        d.ok = true;
        A.ui.fb = null;
        A.save(); A.render();
      };
      A.bindRec(submit);
      A.on('btnCheckBase', submit);
    }
  };

  A.kinds.pred0 = {
    scene: () => Scene.benchScene({ mode: 'jump', masses: 2, label: 'Predict: What happens as you stack on more washers?' }),
    task: (pg, d) => {
      const picked = A.state.prediction;
      const opts = [
        { id: 'higher', label: 'Higher — heavier objects have more energy' },
        { id: 'same',   label: 'The same height — same spring, same jump' },
        { id: 'lower',  label: 'Lower — the same stored energy must lift more mass' }
      ];
      return `${A.title('Predict before you test (ungraded)')}
        <p class="task-sub">As you stack 1, 2, 3, and 4 washers onto the Jumpee’s pop rivet, what will happen to its maximum jump height?</p>
        <div class="opts">${opts.map(o => `<button type="button" class="opt ${picked === o.id ? 'opt-picked' : ''}" data-p0="${o.id}">${o.label}</button>`).join('')}</div>
        ${picked ? A.note('fb-ok', '<strong>Prediction locked in!</strong> Now let’s calibrate with 0 to 4 washers to build your trendline.') : ''}
        ${A.actions(picked ? A.nextBtn('Start Calibrating ▶') : '<button type="button" class="btn-primary" disabled>Pick a prediction first</button>')}`;
    },
    bindTask: (pg, d) => {
      document.querySelectorAll('#taskCard [data-p0]').forEach(b => b.addEventListener('click', () => {
        A.state.prediction = b.dataset.p0;
        d.ok = true;
        A.save(); A.renderTask();
      }));
    }
  };
})();
