#!/usr/bin/env node
// Builds a studio's index.html from its src.html by inlining local stylesheets and scripts.
// GitHub Pages sometimes 404s a studio's separate js/ files right after a deploy, which leaves students with a blank
// page, so the deployed page carries everything inline (see commit f6a036c2). External URLs (Firebase, Desmos, fonts)
// and deferred helpers are left as they are.
//
// Usage: node scripts/inline-studio.js Unit_2/centripetal_workshop
//   reads  <folder>/src.html, writes <folder>/index.html
// or:    node scripts/inline-studio.js admin/centripetal_workshop_monitor.src.html
//   reads  that file, writes the same name without ".src" (admin/centripetal_workshop_monitor.html)
// or:    node scripts/inline-studio.js rocket-cart-lab --public ../physicshero
//   builds the public page from the same source into <that folder>/rocket-cart-lab/index.html
//   (Unit_3/ke_crash_lab goes to ke-crash-lab/: public addresses use hyphens)
//
// In src.html, <!-- class-only --> ... <!-- /class-only --> is kept for the class site and <!-- public-only --> ...
// <!-- /public-only --> for the public site. A public page has to stand alone, so the build stops if it still needs a
// file from this repository or mentions something that belongs to the class.

const fs = require('fs');
const path = require('path');

const repo = path.resolve(__dirname, '..');
const target = path.resolve(repo, process.argv[2] || '');
const publicAt = process.argv[3] === '--public' ? process.argv[4] : null;
const single = target.endsWith('.src.html');
const folder = single ? path.dirname(target) : target;
const srcFile = single ? target : path.join(folder, 'src.html');
const outFile = publicAt ? path.join(path.resolve(publicAt), path.basename(folder).replace(/_/g, '-'), 'index.html') : single ? target.replace(/\.src\.html$/, '.html') : path.join(folder, 'index.html');
if (!process.argv[2] || !fs.existsSync(srcFile) || (process.argv[3] && !publicAt) || (publicAt && (single || !fs.existsSync(publicAt)))) {
  console.error('Usage: node scripts/inline-studio.js <studio folder containing src.html | file.src.html> [--public <folder of the public site>]');
  process.exit(1);
}

const isLocal = href => !/^(https?:)?\/\//.test(href) && !href.startsWith('data:');
const rel = file => path.relative(repo, file).split(path.sep).join('/');
const read = href => {
  const file = path.resolve(folder, href);
  if (!fs.existsSync(file)) throw new Error(`Missing file referenced by src.html: ${href}`);
  return { file, body: fs.readFileSync(file, 'utf8').replace(/<\/script/gi, '<\\/script') };
};

let html = fs.readFileSync(srcFile, 'utf8');
const [keep, drop] = publicAt ? ['public', 'class'] : ['class', 'public'];
html = html.replace(new RegExp(`[ \\t]*<!-- ${drop}-only -->[\\s\\S]*?<!-- /${drop}-only -->\\n?`, 'g'), '').replace(new RegExp(`[ \\t]*<!-- /?${keep}-only -->\\n?`, 'g'), '');
let count = 0;

html = html.replace(/<link rel="stylesheet" href="([^"]+)">/g, (m, href) => {
  if (!isLocal(href)) return m;
  const { file, body } = read(href);
  count++;
  return `<style>\n/* === ${rel(file)} === */\n${publicAt ? body.replace(/\/\*[\s\S]*?\*\/[ \t]*\n?/g, '') : body}</style>`;
});

// Consecutive local scripts become one inline block, in the same order
html = html.replace(/(?:[ \t]*<script src="([^"]+)"><\/script>\s*)+/g, block => {
  const srcs = [...block.matchAll(/<script src="([^"]+)"><\/script>/g)].map(m => m[1]);
  if (!srcs.every(isLocal)) return block;
  const parts = srcs.map(href => {
    const { file, body } = read(href);
    count++;
    // The source comments talk about the class versions, so the public page leaves out our own comments: whole lines, and
    // ones after code that are set off by two or more spaces
    return `// === ${rel(file)} ===\n${publicAt && !rel(file).startsWith('assets/vendor/') ? body.replace(/^[ \t]*\/\/.*\n/gm, '').replace(/[ \t]{2,}\/\/ .*$/gm, '') : body}`;
  });
  return `  <script>\n${parts.join('\n')}\n</script>\n`;
});

html = html.replace(/\n\s*<!-- Source page\.[^\n]*-->/, `\n  <!-- Built from ${path.basename(srcFile)} by scripts/inline-studio.js. Edit the source files, not this page. -->`);
if (publicAt) {
  html = html.replace(/(<link rel="icon"[^>]*href=")([^"]+)"/, (m, start, href) => (isLocal(href) ? `${start}data:image/svg+xml,${encodeURIComponent(read(href).body)}"` : m));
  const local = [...html.matchAll(/<(?:script|link|img)\b[^>]*?(?:src|href)="([^"]+)"/g)].map(m => m[1]).filter(isLocal);
  const inClass = html.match(/orangeusd|firestore|firebase|student_results|google classroom|apiKey=|class progress|orange high|\bmudry's|\bperiods? ?[0-6]\b/i);
  if (local.length || inClass) { console.error(`Not written. The public page still has: ${local.concat(inClass ? inClass[0] : []).join(', ')}`); process.exit(1); }
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
}
fs.writeFileSync(outFile, html);
console.log(`Wrote ${rel(outFile)} with ${count} files inlined.`);
