import './styles/main.css';
import { GameEngine } from './game/GameEngine.js';

const LOADED_DAY = new Date().toDateString();

function safeAutoReload() {
  try {
    const last = Number(sessionStorage.getItem('sw_auto_reload_ts') || 0);
    if (Date.now() - last < 30000) return; // prevent reload loops
    sessionStorage.setItem('sw_auto_reload_ts', String(Date.now()));
    const url = new URL(window.location.href);
    url.searchParams.set('v', String(Date.now()));
    window.location.replace(url.toString());
  } catch {
    window.location.reload();
  }
}

async function checkForFreshBuild() {
  // Never interrupt an active run in progress
  const g = window.__game;
  if (g && g.started && !g.gameOver) return;

  // 1. If the tab was left open past midnight, reload to rotate to today's map
  if (new Date().toDateString() !== LOADED_DAY) {
    safeAutoReload();
    return;
  }

  // 2. On GitHub Pages, check if a newer hashed bundle is deployed in dist/index.html
  if (!window.location.hostname.endsWith('github.io')) return;
  try {
    const currentScript = document.querySelector('script[src*="assets/index-"]');
    const currentMatch = currentScript?.getAttribute('src')?.match(/index-[A-Za-z0-9_-]+\.js/);
    if (!currentMatch) return;

    const res = await fetch(`./index.html?cb=${Date.now()}`, { cache: 'no-store' });
    if (!res.ok) return;
    const html = await res.text();
    const latestMatch = html.match(/index-[A-Za-z0-9_-]+\.js/);
    if (latestMatch && latestMatch[0] !== currentMatch[0]) {
      safeAutoReload();
    }
  } catch {
    // offline or blocked; ignore
  }
}

window.addEventListener('DOMContentLoaded', () => {
  window.__game = new GameEngine();
  checkForFreshBuild();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      checkForFreshBuild();
    }
  });
});
