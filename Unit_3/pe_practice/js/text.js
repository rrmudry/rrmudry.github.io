// Potential Energy Practice — real subscripts and non-breaking math formatting (zero LaTeX).
(function () {
  const SUB_RE = /(\b(?:PE|F|k|h|x|L)|ΔPE)_(g|s|i|f|0|1|2|A|B|C|D)\b/g;
  const NBSP = '\u00A0';
  window.subHTML = str => String(str).split(/(<[^>]+>)/).map(part => (part.startsWith('<') ? part : part
    .replace(SUB_RE, '$1<sub>$2</sub>')
    .replace(/(\d)\s+(?=(?:m\/s²|N\/m|cm|kg|N|m|s|J|times)(?![A-Za-z]))/g, '$1' + NBSP)
    .replace(/\s+([=−+×÷])\s+/g, NBSP + '$1' + NBSP)
  )).join('');
  window.subSVG = str => String(str).split(/(<[^>]+>)/).map(part => (part.startsWith('<') ? part : part
    .replace(SUB_RE, '$1<tspan baseline-shift="sub" font-size="0.72em">$2</tspan>')
  )).join('');
  window.SUB_RE = SUB_RE;
})();
