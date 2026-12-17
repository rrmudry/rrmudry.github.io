// Arcade Top-10 Leaderboard for Santa's Workshop: Siege of Krampus
// Uses an isolated named Firebase app ('santas-workshop') with Anonymous Auth
// so players can submit 3-letter arcade initials without touching OUSD school sign-in.

import { initializeApp, getApps } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import {
  getFirestore,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
  addDoc
} from 'firebase/firestore';
import { ACTIVE_MAP } from './Config.js';

const FIREBASE_CONFIG = {
  projectId: 'site-6e500',
  appId: '1:591530758858:web:1996cdca7316ffc3781a33',
  storageBucket: 'site-6e500.firebasestorage.app',
  apiKey: 'AIzaSyAji2nTjD2dbmzgk8gySWCy-aiQyKvR1i4',
  authDomain: 'site-6e500.firebaseapp.com',
  messagingSenderId: '591530758858'
};

const COLLECTION_NAME = 'santas_workshop_leaderboard';

// Curated 3-letter blocklist: profanity, slurs, hate/self-harm codes, sexual/anatomical terms,
// and common phonetic abbreviations. Format is strictly A-Z (no digits/symbols allowed).
export const BLOCKED_INITIALS = new Set([
  // Explicitly requested + core profanity
  'ASS', 'NGR', 'JEW',
  'FUK', 'FCK', 'FUC', 'FUQ', 'FUX', 'FKK', 'FKU', 'FKY', 'FKM', 'FKN', 'FKT',
  'SHT', 'SHI', 'SHY', 'SHX',
  'CNT', 'KNT', 'BCH', 'BTC', 'BTH',
  'DCK', 'DIK', 'COK', 'KOK', 'COC', 'KOC', 'CUC', 'KUK',
  'CUM', 'KUM', 'JIZ', 'JZZ', 'JZM', 'SPLO',
  'PIS', 'PZZ', 'PUS', 'PSY', 'VAG', 'VGN', 'CLT', 'CLM', 'TWT', 'MUF', 'FAP', 'PNS', 'ANL', 'DLD',
  'TIT', 'TTS', 'BOB', 'BBS', 'JUG', 'BUM', 'AZS', 'AZZ', 'ARS', 'AXX',
  'SEX', 'SXY', 'XXX', 'POR', 'PRN', 'SUK', 'SUC', 'SUCK', 'BLW', 'BJS', 'BJM', 'BJB', 'HJS', 'RJM',
  'HOE', 'HOS', 'HOR', 'WHR', 'SLT', 'SLU', 'THO', 'PMP', 'MIL', 'DIL', 'NUT', 'SAK', 'BAL',
  'DAM', 'DMN', 'HEL', 'HLL', 'WTF', 'WTH', 'STF', 'SOB', 'POS', 'FML', 'OMF', 'AFK',
  'POO', 'PEE', 'PUD', 'FAG', 'FGT', 'FGG', 'FGS', 'DYK', 'QUR', 'QER', 'GAY', 'GAI', 'TRN', 'TRK',
  // Racial, ethnic, religious slurs & hate/extremist codes
  'NIG', 'NGA', 'NGG', 'NGR', 'NGZ', 'NGR', 'NKR', 'NGR', 'NEG', 'NGR', 'KOO', 'CON',
  'KKK', 'KLU', 'NZI', 'NZY', 'NAZ', 'SSX', 'HTL', 'WPP', 'WHT',
  'KIK', 'KYK', 'JAP', 'CHX', 'CHK', 'CNK', 'GOK', 'GUK', 'WOP', 'DAG', 'SPK', 'SPC', 'WET', 'BNS',
  'PAX', 'PAK', 'RAG', 'TWD', 'GYP', 'ABO', 'CRK', 'HNK', 'YID', 'GOY',
  // Violence, self-harm, drugs, explicit references
  'KYS', 'DIE', 'KIL', 'KLL', 'MUR', 'RPE', 'RAP', 'PDF', 'PDD', 'PED',
  'LSD', 'THC', 'PCP', 'MTH', 'COK', 'CRK', 'POT', 'XTC', 'MDM',
  'STD', 'STI', 'HIV', 'AID', 'POX', 'SYP',
  'DMB', 'IDK', 'FUB', 'SNO', 'SNG'
]);
// Remove accidental non-3-letter entries if any
for (const k of Array.from(BLOCKED_INITIALS)) {
  if (k.length !== 3) BLOCKED_INITIALS.delete(k);
}
// Ensure harmless common initials aren't accidentally blocked
['IDK', 'AFK', 'BOB', 'POT', 'CON', 'PAX', 'WET', 'BNS', 'SNO', 'SNG', 'DIL', 'MIL', 'SAK', 'BAL', 'RAG', 'ABO', 'AID', 'STI', 'GOY', 'SHY'].forEach((w) => BLOCKED_INITIALS.delete(w));

let appInstance = null;
let db = null;
let auth = null;
let currentUser = null;
let initPromise = null;

function ensureFirebase() {
  if (initPromise) return initPromise;
  initPromise = (async () => {
    const existing = getApps().find((a) => a.name === 'santas-workshop');
    appInstance = existing || initializeApp(FIREBASE_CONFIG, 'santas-workshop');
    db = getFirestore(appInstance);
    auth = getAuth(appInstance);

    currentUser = await new Promise((resolve) => {
      const unsub = onAuthStateChanged(auth, (u) => {
        unsub();
        resolve(u);
      });
    });

    if (!currentUser) {
      try {
        const cred = await signInAnonymously(auth);
        currentUser = cred.user;
      } catch (err) {
        console.warn('[Leaderboard] Anonymous auth unavailable:', err?.message || err);
      }
    }
    return { db, auth, user: currentUser };
  })();
  return initPromise;
}

export function computeRankKey(wave, score) {
  const safeWave = Math.max(0, Math.min(500, Math.floor(Number(wave) || 0)));
  const safeScore = Math.max(0, Math.min(99999999, Math.floor(Number(score) || 0)));
  return safeWave * 100000000 + safeScore;
}

export function validateInitials(raw) {
  const code = String(raw || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (code.length !== 3) {
    return { ok: false, code, reason: 'Enter exactly 3 letters (A–Z).' };
  }
  if (BLOCKED_INITIALS.has(code)) {
    return { ok: false, code, reason: 'Those initials aren\'t allowed — pick another 3-letter combo!' };
  }
  return { ok: true, code, reason: '' };
}

export class LeaderboardService {
  constructor() {
    this.entries = [];
    this.loaded = false;
    this.error = null;
  }

  async fetchTop10() {
    try {
      const { db: firestore } = await ensureFirebase();
      const q = query(
        collection(firestore, COLLECTION_NAME),
        orderBy('rankKey', 'desc'),
        limit(200)
      );
      const snap = await getDocs(q);
      const rows = [];
      snap.forEach((docSnap) => {
        const d = docSnap.data() || {};
        const entryMap = String(d.mapName || 'Whispering Pines');
        if (ACTIVE_MAP && ACTIVE_MAP.name && entryMap !== ACTIVE_MAP.name) return;
        rows.push({
          id: docSnap.id,
          initials: String(d.initials || 'ELF').toUpperCase().slice(0, 3),
          wave: Number(d.wave || 0),
          score: Number(d.score || 0),
          rankKey: Number(d.rankKey || computeRankKey(d.wave, d.score)),
          mapName: entryMap,
          patch: String(d.patch || 'v1.1'),
          createdAt: Number(d.createdAt || 0)
        });
      });
      rows.sort((a, b) => b.rankKey - a.rankKey);
      this.entries = rows.slice(0, 10);
      this.loaded = true;
      this.error = null;
      return this.entries;
    } catch (err) {
      console.warn('[Leaderboard] Could not fetch scores:', err?.message || err);
      this.error = 'Leaderboard offline';
      return this.entries;
    }
  }

  qualifiesForTop10(wave, score) {
    const w = Math.floor(Number(wave) || 0);
    const s = Math.floor(Number(score) || 0);
    if (w < 1 && s <= 0) return false;
    if (this.entries.length < 10) return true;
    const candidateKey = computeRankKey(w, s);
    const tenthKey = this.entries[this.entries.length - 1].rankKey;
    return candidateKey > tenthKey;
  }

  async submitScore({ initials, wave, score, mapName, patch }) {
    const check = validateInitials(initials);
    if (!check.ok) {
      throw new Error(check.reason);
    }

    const { db: firestore, user } = await ensureFirebase();
    if (!user) {
      throw new Error('Could not connect to Arcade Leaderboard. Check internet connection.');
    }

    const safeWave = Math.max(1, Math.min(200, Math.floor(Number(wave) || 1)));
    const safeScore = Math.max(0, Math.min(10000000, Math.floor(Number(score) || 0)));
    const rankKey = computeRankKey(safeWave, safeScore);

    const payload = {
      initials: check.code,
      wave: safeWave,
      score: safeScore,
      rankKey,
      mapName: String(mapName || 'Whispering Pines').slice(0, 40),
      patch: String(patch || 'v1.1').slice(0, 12),
      uid: user.uid,
      createdAt: Date.now()
    };

    const docRef = await addDoc(collection(firestore, COLLECTION_NAME), payload);
    await this.fetchTop10();
    return { id: docRef.id, entry: payload, entries: this.entries };
  }
}
