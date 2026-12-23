// Coaster Forge 3D — adds up points, stars and passed contracts from saved progress. Used by both sites.
(function () {
  function summarize(progress) {
    const contracts = Object.values((progress && progress.contracts) || {}).filter(Boolean);
    const sum = { totalPoints: 0, totalStars: 0, passedCount: 0, bestThrill: Number(progress && progress.bestThrill) || 0 };
    contracts.forEach(c => {
      sum.totalPoints += Number(c.points) || 0;
      sum.totalStars += Number(c.stars) || 0;
      if (c.passed) sum.passedCount += 1;
      sum.bestThrill = Math.max(sum.bestThrill, Number(c.bestThrill) || 0);
    });
    return sum;
  }

  window.CoasterProgress = { summarize };
})();
