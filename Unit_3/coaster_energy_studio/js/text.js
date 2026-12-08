// Roller Coaster Energy Lab — real subscripts and no-wrap math in task cards.
(function () {
  const SUB_RE = /\b(PE|KE|E|h|v|m)_(g|s|total|thermal|mech|start|max|A|B|C|D|1|2|0)\b/g;
  const NBSP = '\u00A0';
  window.subHTML = str => String(str).split(/(<[^>]+>)/).map(part => (part.startsWith('<') ? part : part
    .replace(SUB_RE, '$1<sub>$2</sub>')
    .replace(/(\d)\s+(?=(?:m\/s²|m\/s|kg|kJ|J|N|m|s)(?![A-Za-z]))/g, '$1' + NBSP)
    .replace(/\s+([=−+×÷])\s+/g, NBSP + '$1' + NBSP)
  )).join('');
  window.SUB_RE = SUB_RE;
})();
