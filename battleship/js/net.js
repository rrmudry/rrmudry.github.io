// Firestore layer for Broadside. Anonymous sign-in on a separate named Firebase app, so it
// never touches the Google sign-in that other pages on this site use.
//
// battleship_games/{code}            shared game state (both players + lobby can read)
// battleship_games/{code}/fleets/{uid}  one player's secret ship layout (owner-only)
//
// The shooter writes `pending`; the defender's device checks it against its own secret fleet
// and writes the result. Neither device ever downloads the other player's ships until game over.
import { resolveShot, validFleet } from './rules.js';

const CONFIG = {
  projectId: 'site-6e500',
  appId: '1:591530758858:web:1996cdca7316ffc3781a33',
  storageBucket: 'site-6e500.firebasestorage.app',
  apiKey: 'AIzaSyAji2nTjD2dbmzgk8gySWCy-aiQyKvR1i4',
  authDomain: 'site-6e500.firebaseapp.com',
  messagingSenderId: '591530758858',
};
const COL = 'battleship_games';
export const STALE_MS = 60000;

let db, auth, me = null;
export const uid = () => me && me.uid;
export const other = (role) => (role === 'host' ? 'guest' : 'host');

export async function init() {
  const app = (firebase.apps || []).find((a) => a.name === 'broadside') || firebase.initializeApp(CONFIG, 'broadside');
  db = app.firestore();
  auth = app.auth();
  me = await new Promise((res) => { const off = auth.onAuthStateChanged((u) => { off(); res(u); }); });
  if (!me) me = (await auth.signInAnonymously()).user;
  return me;
}

const games = () => db.collection(COL);
const gameRef = (id) => games().doc(id);

export function roleIn(game) {
  if (!game || !me) return null;
  if (game.host && game.host.uid === me.uid) return 'host';
  if (game.guest && game.guest.uid === me.uid) return 'guest';
  return null;
}

// ---------- lobby ----------
export function watchLobby(cb) {
  return games().where('status', '==', 'waiting').onSnapshot((snap) => {
    const now = Date.now();
    const list = snap.docs
      .map((d) => ({ id: d.id, ...d.data() }))
      .filter((g) => g.lastSeen && now - (g.lastSeen.host || 0) < STALE_MS)
      .sort((a, b) => b.createdAt - a.createdAt);
    cb(list);
  }, (err) => cb(null, err));
}

const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
const newCode = () => Array.from({ length: 5 }, () => CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)]).join('');

const freshRound = (firstTurn) => ({
  ready: { host: false, guest: false },
  turn: firstTurn || 'host',
  pending: null,
  shots: { host: [], guest: [] },
  winner: null,
  reveal: { host: null, guest: null },
});

export async function createGame(name) {
  const code = newCode();
  const now = Date.now();
  await gameRef(code).set({
    status: 'waiting',
    host: { uid: me.uid, name },
    guest: null,
    uids: [me.uid],
    createdAt: now,
    lastSeen: { host: now, guest: 0 },
    round: 1,
    ...freshRound(),
  });
  return code;
}

export async function joinGame(code, name) {
  const ref = gameRef(code.trim().toUpperCase());
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new Error('No game with that code.');
    const g = snap.data();
    if (g.host.uid === me.uid) return ref.id; // rejoining my own game
    if (g.guest && g.guest.uid === me.uid) return ref.id;
    if (g.status !== 'waiting' || g.guest) throw new Error('That game already has two captains.');
    tx.update(ref, {
      guest: { uid: me.uid, name },
      uids: [g.host.uid, me.uid],
      status: 'placing',
      'lastSeen.guest': Date.now(),
    });
    return ref.id;
  });
}

export const getGame = async (id) => { const s = await gameRef(id).get(); return s.exists ? { id, ...s.data() } : null; };
export const watchGame = (id, cb) => gameRef(id).onSnapshot((s) => cb(s.exists ? { id, ...s.data() } : null));
export const heartbeat = (id, role) => gameRef(id).update({ ['lastSeen.' + role]: Date.now() }).catch(() => {});
export const cancelGame = (id) => gameRef(id).delete();
export const leaveGame = (id, role) => gameRef(id).update({ status: 'abandoned', leftBy: role });

// ---------- fleets (secret) ----------
const fleetRef = (id) => gameRef(id).collection('fleets').doc(me.uid);
export async function loadFleet(id, round) {
  const s = await fleetRef(id).get();
  const d = s.exists ? s.data() : null;
  return d && d.round === round && validFleet(d.ships) ? d.ships : null;
}

export async function setReady(id, role, ships, round) {
  if (!validFleet(ships)) throw new Error('Place all five ships first.');
  await fleetRef(id).set({ ships, round });
  const ref = gameRef(id);
  await db.runTransaction(async (tx) => {
    const g = (await tx.get(ref)).data();
    if (g.status !== 'placing') return;
    const patch = { ['ready.' + role]: true };
    if (g.ready[other(role)]) {
      patch.status = 'playing';
      // First round: coin flip. Rematches: the last loser already holds `turn`.
      if (!(g.round > 1)) patch.turn = Math.random() < 0.5 ? 'host' : 'guest';
    }
    tx.update(ref, patch);
  });
}

// ---------- battle ----------
export async function fire(id, role, cell) {
  const ref = gameRef(id);
  return db.runTransaction(async (tx) => {
    const g = (await tx.get(ref)).data();
    if (g.status !== 'playing' || g.turn !== role || g.pending) return false;
    if (g.shots[role].some((s) => s.cell === cell)) return false;
    tx.update(ref, { pending: { by: role, cell, n: g.shots[role].length } });
    return true;
  });
}

// Called on the defender's device when `pending` targets them.
export async function resolvePending(id, role, ships) {
  const ref = gameRef(id);
  return db.runTransaction(async (tx) => {
    const g = (await tx.get(ref)).data();
    const p = g.pending;
    const shooter = other(role);
    if (!p || p.by !== shooter || g.status !== 'playing') return null;
    const prior = g.shots[shooter].filter((s) => s.res === 'hit').map((s) => s.cell);
    const r = resolveShot(ships, prior, p.cell);
    const shot = { cell: p.cell, res: r.res };
    if (r.sunk) { shot.sunk = r.sunk; shot.ship = r.ship; }
    const patch = {
      ['shots.' + shooter]: [...g.shots[shooter], shot],
      pending: null,
      turn: role,
    };
    if (r.allSunk) { patch.status = 'done'; patch.winner = shooter; }
    tx.update(ref, patch);
    return shot;
  });
}

export const revealFleet = (id, role, ships) => gameRef(id).update({ ['reveal.' + role]: ships }).catch(() => {});

export async function rematch(id) {
  const ref = gameRef(id);
  await db.runTransaction(async (tx) => {
    const g = (await tx.get(ref)).data();
    if (g.status !== 'done') return;
    const loser = other(g.winner);
    tx.update(ref, { status: 'placing', round: (g.round || 1) + 1, ...freshRound(loser) });
  });
}
