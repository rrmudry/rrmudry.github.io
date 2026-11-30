// Gravitational Potential Energy Studio — real subscripts and no-wrap math in the task card.
// Symbols are written in source as PE_g, F_g, h_0, h_1, h_2, ΔPE_g. Adapted from Unit_3/work_studio/js/text.js.

(function () {
  const SUB_RE = /\b(PE|F|W|a|v|d|h|E)_(net|max|push|pull|hand|lift|par|total|f|g|N|0|1|2|i)\b/g;
  const NBSP = '\u00A0';
  // Only text between tags is changed, so attributes stay valid.
  window.subHTML = str => String(str).split(/(<[^>]+>)/).map(part => (part.startsWith('<') ? part : part
    .replace(SUB_RE, '$1<sub>$2</sub>')
    .replace(/(\d)\s+(?=(?:m\/s²|m\/s|kg|N|m|s|J|times)(?![A-Za-z]))/g, '$1' + NBSP)
    .replace(/\s+([=−+×÷])\s+/g, NBSP + '$1' + NBSP)
  )).join('');
  window.SUB_RE = SUB_RE;
})();
