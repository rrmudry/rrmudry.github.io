// Shared group-credit expansion for student_results subcollections.
// When a lab is completed on one Chromebook per group (e.g. Jumpeez Pop-Up Energy Challenge),
// verified classmates listed in `groupMembers` within the same period receive the group's score,
// keeping the highest score if a student appears on multiple submissions (Rule B).

const normName = s => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase();

function computeRawPct(data) {
  let rawPct = 0;
  if (data.percentage !== undefined && data.percentage !== null) {
    rawPct = Number(data.percentage);
  } else if (data.score !== undefined && data.score !== null) {
    const numScore = Number(data.score);
    const max = Number(data.total_points || data.totalPoints || data.maxScore || data.maxPoints || 0);
    if (max > 0 && numScore <= max) {
      rawPct = Math.round((numScore / max) * 100);
    } else {
      rawPct = numScore;
    }
  } else if (data.isCompleted) {
    rawPct = 100;
  } else if (data.labState && data.labState.currentStep) {
    const step = data.labState.currentStep;
    rawPct = step >= 5 ? 85 : (step >= 3 ? 70 : (step >= 2 ? 60 : 50));
  }
  return rawPct;
}

function buildPeriodNameIndex(rosterMap) {
  const index = new Map();
  if (!rosterMap) return index;
  for (const [sId, info] of rosterMap.entries()) {
    if (!info || info.period === undefined || info.period === null || info.period === 'T' || info.period === '---' || !info.name) {
      continue;
    }
    const key = `${String(info.period).trim()}|${normName(info.name)}`;
    index.set(key, index.has(key) ? 'AMBIGUOUS' : sId);
  }
  return index;
}

const TEACHER_IDS = new Set(['rmudry', 'ryan.mudry', 'ryanmudry']);

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const hasNum = v => v !== undefined && v !== null && v !== '' && Number.isFinite(Number(v));

function deriveSplitPoints(data, rawPct) {
  const quizPct = Number(data.quizBest || 0);
  const quizPts = hasNum(data.quizPoints)
    ? clamp(Number(data.quizPoints), 0, 4)
    : clamp((quizPct / 100) * 4, 0, 4);
  let guidedPts = 0;
  if (data.quizOnly === true) {
    guidedPts = 0;
  } else if (hasNum(data.guidedPoints)) {
    guidedPts = clamp(Number(data.guidedPoints), 0, 6);
  } else {
    guidedPts = clamp((rawPct / 10) - quizPts, 0, 6);
  }
  return { guidedPts, quizPts };
}

function expandGroupCredit(rawDocs, rosterMap, options = {}) {
  const droppedIds = options.droppedIds || new Set();
  const log = typeof options.log === 'function' ? options.log : null;
  const nameIndex = buildPeriodNameIndex(rosterMap);
  const studentById = new Map();

  const ensureEntry = (sId, base) => {
    let entry = studentById.get(sId);
    if (!entry) {
      entry = {
        studentId: sId,
        name: base.name,
        email: base.email,
        period: base.period,
        rawPercentage: 0,
        legacyRawPct: 0,
        bestGuidedPts: 0,
        ownQuizPts: 0,
        splitActive: false,
        isTransferBaseline: !!base.isTransferBaseline
      };
      studentById.set(sId, entry);
    } else {
      if (base.name && (!entry.name || entry.name.startsWith('Student '))) entry.name = base.name;
      if (base.period && base.period !== '---' && entry.period === '---') entry.period = base.period;
      if (base.isTransferBaseline) entry.isTransferBaseline = true;
    }
    return entry;
  };

  const recomputePct = entry => {
    const splitPct = entry.splitActive
      ? Math.min(100, Math.round(((entry.bestGuidedPts + entry.ownQuizPts) / 10) * 100))
      : 0;
    const nextPct = Math.max(entry.legacyRawPct, splitPct);
    const improved = nextPct > entry.rawPercentage;
    entry.rawPercentage = nextPct;
    return improved;
  };

  for (const doc of rawDocs || []) {
    const data = doc.data || {};
    const sId = String(data.student_id || data.studentId || doc.id).trim();
    const rosterInfo = (rosterMap && rosterMap.get(sId)) || {};
    const rawPeriod = (rosterInfo.period !== undefined && rosterInfo.period !== null && rosterInfo.period !== 'N/A' && rosterInfo.period !== '')
      ? rosterInfo.period
      : (data.class_period !== undefined && data.class_period !== null && data.class_period !== 'N/A' && data.class_period !== '' ? data.class_period : '---');
    const cleanPeriod = (rawPeriod !== undefined && rawPeriod !== null && rawPeriod !== '') ? String(rawPeriod) : '---';
    const rawPct = computeRawPct(data);

    const members = Array.isArray(data.groupMembers)
      ? data.groupMembers
      : (data.state && data.state.setup && Array.isArray(data.state.setup.groupMembers) ? data.state.setup.groupMembers : []);
    const isTeacherRecord = data.isTeacherTest === true || TEACHER_IDS.has(sId.toLowerCase());
    const useSplit = data.quizOnly === true || hasNum(data.guidedPoints) || hasNum(data.quizPoints);

    const owner = ensureEntry(sId, {
      name: data.student_name || data.studentName || rosterInfo.name || `Student ${sId}`,
      email: rosterInfo.email || `${sId}@orangeusd.org`,
      period: cleanPeriod,
      isTransferBaseline: !!(data.isTransferBaseline || rosterInfo.isTransferBaseline)
    });

    const splitVals = useSplit ? deriveSplitPoints(data, rawPct) : null;
    if (useSplit) {
      owner.splitActive = true;
      owner.bestGuidedPts = Math.max(owner.bestGuidedPts, splitVals.guidedPts);
      owner.ownQuizPts = Math.max(owner.ownQuizPts, splitVals.quizPts);
    } else if (rawPct > owner.legacyRawPct) {
      owner.legacyRawPct = rawPct;
    }
    recomputePct(owner);

    const canShare = !isTeacherRecord && !data.quizOnly && cleanPeriod !== 'T' && cleanPeriod !== '---'
      && members.length > 0 && (useSplit ? splitVals.guidedPts > 0 : rawPct > 0);
    if (canShare) {
      for (const m of members) {
        if (!m || m.isPrimary || m.rosterVerified === false || !m.name) continue;
        const mKey = `${cleanPeriod}|${normName(m.name)}`;
        const memberId = nameIndex.get(mKey);
        if (!memberId || memberId === 'AMBIGUOUS' || memberId === sId || droppedIds.has(memberId)) continue;
        const mRoster = (rosterMap && rosterMap.get(memberId)) || {};
        const mate = ensureEntry(memberId, {
          name: mRoster.name || m.name,
          email: mRoster.email || `${memberId}@orangeusd.org`,
          period: cleanPeriod,
          isTransferBaseline: !!mRoster.isTransferBaseline
        });
        if (useSplit) {
          mate.splitActive = true;
          mate.bestGuidedPts = Math.max(mate.bestGuidedPts, splitVals.guidedPts);
        } else if (rawPct > mate.legacyRawPct) {
          mate.legacyRawPct = rawPct;
        }
        const improved = recomputePct(mate);
        if (improved && log) {
          log(`   👥 Group credit: ${mate.name} (${memberId}, P${cleanPeriod}) ← ${mate.rawPercentage}% via ${sId}`);
        }
      }
    }
  }

  return Array.from(studentById.values()).map(({ legacyRawPct, bestGuidedPts, ownQuizPts, splitActive, ...rest }) => rest);
}

module.exports = { expandGroupCredit, buildPeriodNameIndex, computeRawPct, normName };
