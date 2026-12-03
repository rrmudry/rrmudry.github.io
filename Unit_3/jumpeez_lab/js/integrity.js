// Rubber Band Stretch Lab — integrity checks for the teacher Class Progress monitor.
(function () {
  const FAST_SECONDS = 45;

  function check(doc) {
    try {
      return checkRecord(doc);
    } catch (e) {
      return ['This record could not be checked. It may have been edited.'];
    }
  }

  function checkRecord(doc) {
    const flags = [];
    const st = doc.studioState;
    const score = doc.score || 0;
    if (!st || typeof st !== 'object' || !st.parts || !st.quiz) {
      if (score > 0) flags.push('Score on record, but no saved work.');
      return flags;
    }
    const tier = ['conceptual', 'cp', 'honors'].includes(doc.track) ? doc.track : 'cp';
    const supported = window.Lesson.earnedPoints(st, tier);
    if (score > supported + 0.15) flags.push(`Score of ${score} is higher than saved work supports (about ${supported.toFixed(1)}).`);

    const attempts = st.quiz.attempts || [];
    const best = st.quiz.best || 0;
    if (doc.quiz_best !== undefined && doc.quiz_best !== best) flags.push('Mastery Check score on record does not match saved work.');
    if (best > 0) {
      if (!attempts.length || Math.max(...attempts.map(a => a.pct)) !== best) flags.push('Best Mastery Check score does not match any attempt.');
      const last = st.quiz.last;
      if (!last || !Array.isArray(last.items) || !Array.isArray(last.answers)) flags.push('Mastery Check score, but no saved questions.');
      else {
        const graded = window.HL.gradeQuiz(last.items, last.answers);
        const att = attempts[attempts.length - 1];
        if (att && graded.percent !== att.pct) flags.push(`Latest Mastery Check says ${att.pct}%, but saved answers grade to ${graded.percent}%.`);
        if (att && att.secs !== null && att.secs !== undefined && att.secs < FAST_SECONDS && att.pct >= 75) {
          flags.push(`Scored ${att.pct}% on Mastery Check in ${att.secs} seconds.`);
        }
      }
    }

    const t1 = st.table1 || [], t2 = st.table2 || [];
    const graphDone = st.parts.graph && st.parts.graph.done;
    if (graphDone && (t1.length < 5 || t2.length < 3)) {
      flags.push(`Graph finished with ${t1.length}/5 (1-band) and ${t2.length}/3 (2-band) trials.`);
    }
    // Flag suspiciously flat/identical force readings across all 5 trials
    if (t1.length >= 5) {
      const uniq = new Set(t1.map(r => Number(r.F).toFixed(2)));
      if (uniq.size <= 2) flags.push('All 1-band force readings are almost identical.');
    }
    return flags;
  }

  window.Integrity = { check };
})();
