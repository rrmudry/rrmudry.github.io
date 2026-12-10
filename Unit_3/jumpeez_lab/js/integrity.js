// Jumpeez Pop-Up Energy Challenge — integrity checks for the teacher Class Progress monitor.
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
    const st = doc.state || doc.studioState;
    const score = doc.points !== undefined ? doc.points : (doc.score || 0);
    if (!st || typeof st !== 'object' || !st.parts || !st.quiz) {
      if (score > 0) flags.push('Score on record, but no saved work.');
      return flags;
    }
    const tier = ['conceptual', 'cp', 'honors'].includes(doc.tier || doc.track) ? (doc.tier || doc.track) : 'cp';
    const supported = window.Lesson.earnedPoints(st, tier);
    if (score > supported + 0.15) flags.push(`Score of ${score} is higher than saved work supports (about ${supported.toFixed(1)}).`);

    const attempts = st.quiz.attempts || [];
    const best = st.quiz.best || 0;
    const recBest = doc.quizBest !== undefined ? doc.quizBest : doc.quiz_best;
    if (recBest !== undefined && recBest !== best) flags.push('Mastery Check score on record does not match saved work.');
    if (best > 0) {
      if (!attempts.length || Math.max(...attempts.map(a => a.pct)) !== best) flags.push('Best Mastery Check score does not match any attempt.');
      const last = st.quiz.last;
      if (!last || !Array.isArray(last.items) || !Array.isArray(last.answers)) flags.push('Mastery Check score, but no saved questions.');
      else {
        const graded = window.JL.gradeQuiz(last.items, last.answers);
        const att = attempts[attempts.length - 1];
        if (att && graded.percent !== att.pct) flags.push(`Latest Mastery Check says ${att.pct}%, but saved answers grade to ${graded.percent}%.`);
        if (att && att.secs !== null && att.secs !== undefined && att.secs < FAST_SECONDS && att.pct >= 75) {
          flags.push(`Scored ${att.pct}% on Mastery Check in ${att.secs} seconds.`);
        }
      }
    }

    const trials = st.trials || [];
    const graphDone = st.parts.graph && st.parts.graph.done;
    if (graphDone && trials.length < 5) {
      flags.push(`Graph finished with ${trials.length}/5 washer calibration trials.`);
    }
    if (trials.length >= 5) {
      const uniq = new Set(trials.map(r => Number(r.h_m).toFixed(3)));
      if (uniq.size <= 2) flags.push('All 5 calibration jump heights are almost identical.');
    }
    return flags;
  }

  window.Integrity = { check };
})();
