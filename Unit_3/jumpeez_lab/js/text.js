// Jumpeez Pop-Up Energy Challenge — real subscripts and no-wrap math in the task card.
(function () {
  const SUB_RE = /\b(L|F|k|x|PE|W|E|m|h)_(0|1|2|3|s|g|eff|real|max|series|total|avg|base|obj|object|new|original)\b/g;
  const NBSP = '\u00a0';
  window.subHTML = str => String(str).split(/(<[^>]+>)/).map(part => (part.startsWith('<') ? part : part
    .replace(SUB_RE, '$1<sub>$2</sub>')
    .replace(/(\d)\s+(?=(?:m\/s²|N\/m|cm|mm|kg|m|N|J|s|times)(?![A-Za-z]))/g, '$1' + NBSP)
    .replace(/\s+([=−+×÷])\s+/g, NBSP + '$1' + NBSP)
  )).join('');
  window.SUB_RE = SUB_RE;
})();
