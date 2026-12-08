// Roller Coaster Energy Lab — real subscripts and no-wrap math in task cards.
(function () {
  const SUB_RE = /\b(PE|KE|E|h|v|m)_(g|s|total|thermal|mech|start|max|A|B|C|D|1|2|0)\b/g;
  const NBSP = '\u00A0';
  window.subHTML = str => String(str).split(/(<[^>]+>)/).map(part => (part.startsWith('<') ? part : part
    .replace(SUB_RE, '$1<sub>$2</sub>')
    .replace(/(\d)\s+(?=(?:m\/s²|m\/s|kg|kJ|J|N|m|s)(?![A-Za-z]))/g, '$1' + NBSP)
    .replace(/\s+([=−+×÷])\s+/g, NBSP + '$1' + NBSP)
  )).join('');
  window.fracHTML = (num, den) => `<span class="frac"><span class="frac-num">${num}</span><span class="frac-den">${den}</span></span>`;
  window.radHTML = inner => `<span class="rad"><svg class="rad-sign" viewBox="0 0 18 40" preserveAspectRatio="none" aria-hidden="true"><path d="M1 24 L5 21 L9.5 37 L17.5 1.5" fill="none" stroke="currentColor" stroke-width="2.4" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="rad-body">${inner}</span></span>`;
  window.SUB_RE = SUB_RE;
})();
