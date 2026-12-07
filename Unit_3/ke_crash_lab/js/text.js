// Kinetic Energy Crash Lab — real subscripts and no-wrap math in the task card.
// Symbols are written in source as PE_g, KE_1, v_1. Adapted from Unit_2/highway_curve_lab/js/text.js.

(function () {
  const SUB_RE = /\b(PE|KE|F|m|v)_(g|net|max|1|2|0|new|old)\b/g;
  const NBSP = ' ';
  // Only text between tags is changed, so attributes stay valid.
  window.subHTML = str => String(str).split(/(<[^>]+>)/).map(part => (part.startsWith('<') ? part : part
    .replace(SUB_RE, '$1<sub>$2</sub>')
    .replace(/(\d)\s+(?=(?:m²\/s²|m\/s²|m\/s|kg|J|N|m|s|times|crates?)(?![A-Za-z]))/g, '$1' + NBSP)
    .replace(/\s+([=−+×÷])\s+/g, NBSP + '$1' + NBSP)
  )).join('');
  window.SUB_RE = SUB_RE;
})();
