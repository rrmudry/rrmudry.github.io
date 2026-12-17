// Test-only stand-in for Firebase compat API (Firestore + Auth + RTDB) when ?mock=1 is in the URL.
// Data lives in localStorage so multiple browser tabs on the same origin share one live room.
// ?user=rmudry -> teacher host account; ?signedout=1 -> anonymous phone player.
(function () {
  'use strict';
  const KEY = 'trmock:';
  const params = new URLSearchParams(location.search);
  const who = (params.get('user') || 'student1').toLowerCase();
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const listeners = new Set();

  const read = (path) => { const v = localStorage.getItem(KEY + path); return v ? JSON.parse(v) : undefined; };
  const write = (path, data) => {
    if (data === undefined) localStorage.removeItem(KEY + path);
    else localStorage.setItem(KEY + path, JSON.stringify(data));
    notify();
  };
  const notify = () => setTimeout(() => listeners.forEach((l) => l.fire()), 0);
  window.addEventListener('storage', (e) => { if (e.key && e.key.startsWith(KEY)) notify(); });

  class DocSnap {
    constructor(id, ref, d) { this.id = id; this.ref = ref; this._d = d; this.exists = d !== undefined; }
    data() { return this._d === undefined ? undefined : clone(this._d); }
  }
  const watch = (snapshot, cb) => {
    let last;
    const l = { fire: () => { const s = snapshot(); const k = JSON.stringify(s.key); if (k !== last) { last = k; cb(s.value); } } };
    listeners.add(l); l.fire();
    return () => listeners.delete(l);
  };

  class DocRef {
    constructor(path) { this.path = path; this.id = path.split('/').pop(); }
    collection(n) { return new ColRef(this.path + '/' + n); }
    snap() { return new DocSnap(this.id, this, read(this.path)); }
    async get() { return this.snap(); }
    async set(d, opt) { write(this.path, { ...(opt && opt.merge ? read(this.path) || {} : {}), ...clone(d) }); }
    async update(d) {
      const cur = read(this.path);
      if (!cur) throw new Error('not-found');
      write(this.path, { ...cur, ...clone(d) });
    }
    async delete() { write(this.path, undefined); }
    onSnapshot(cb) { return watch(() => ({ key: read(this.path) || null, value: this.snap() }), cb); }
  }

  class Query {
    constructor(path, filters = []) { this.path = path; this.filters = filters; }
    where(f, op, v) { return new Query(this.path, [...this.filters, [f, op, v]]); }
    limit() { return this; }
    docs() {
      const pre = KEY + this.path + '/', out = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k.startsWith(pre) || k.slice(pre.length).includes('/')) continue;
        const ref = new DocRef(k.slice(KEY.length)), d = read(ref.path);
        const ok = this.filters.every(([f, op, v]) => op === '==' ? d[f] === v : op === '>=' ? d[f] >= v : op === 'array-contains' ? (d[f] || []).includes(v) : true);
        if (ok) out.push(new DocSnap(ref.id, ref, d));
      }
      return out.sort((a, b) => (a.id < b.id ? -1 : 1));
    }
    async get() { const docs = this.docs(); return { docs, empty: !docs.length, size: docs.length }; }
    onSnapshot(cb) {
      return watch(() => { const docs = this.docs(); return { key: docs.map((d) => [d.id, d._d]), value: { docs, empty: !docs.length, size: docs.length } }; }, cb);
    }
  }
  class ColRef extends Query {
    doc(id) { return new DocRef(this.path + '/' + (id || Math.random().toString(36).slice(2, 12))); }
  }

  const db = { collection: (p) => new ColRef(p) };
  const fakeUser = { uid: 'mock-' + who, email: who + '@orangeusd.org', displayName: who.charAt(0).toUpperCase() + who.slice(1), emailVerified: true };
  const authCbs = [];
  const auth = {
    currentUser: params.get('signedout') ? null : fakeUser,
    onAuthStateChanged(cb) { authCbs.push(cb); setTimeout(() => cb(auth.currentUser), 0); return () => {}; },
    async signInWithPopup() { auth.currentUser = fakeUser; authCbs.forEach((cb) => cb(fakeUser)); return { user: fakeUser }; },
    async signInAnonymously() {
      let id = sessionStorage.getItem('trmockAnon');
      if (!id) { id = Math.random().toString(36).slice(2, 10); sessionStorage.setItem('trmockAnon', id); }
      auth.currentUser = { uid: 'anon-' + id, email: null, isAnonymous: true };
      authCbs.forEach((cb) => cb(auth.currentUser)); return { user: auth.currentUser };
    },
    async signOut() { auth.currentUser = null; authCbs.forEach((cb) => cb(null)); },
  };
  function GoogleAuthProvider() {}
  GoogleAuthProvider.prototype.setCustomParameters = function () {};

  function makeRtdbRef(path) {
    const clean = String(path || '').replace(/^\/+|\/+$/g, '');
    const key = 'rtdb/' + clean;
    return {
      async set(val) { write(key, clone(val)); },
      async remove() {
        const pre = KEY + key;
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const k = localStorage.key(i);
          if (k === pre || k.startsWith(pre + '/')) localStorage.removeItem(k);
        }
        notify();
      },
      on(ev, cb) {
        const pre = KEY + key + '/';
        const seen = new Map();
        const l = {
          fire: () => {
            for (let i = 0; i < localStorage.length; i++) {
              const k = localStorage.key(i);
              if (!k || !k.startsWith(pre)) continue;
              const childKey = k.slice(pre.length);
              if (childKey.includes('/')) continue;
              const raw = localStorage.getItem(k);
              if (seen.get(childKey) !== raw) {
                const isNew = !seen.has(childKey);
                seen.set(childKey, raw);
                if ((ev === 'child_added' && isNew) || (ev === 'child_changed' && !isNew)) {
                  cb({ key: childKey, val: () => JSON.parse(raw) });
                }
              }
            }
          }
        };
        listeners.add(l); l.fire();
        return cb;
      },
      off() {}
    };
  }

  window.firebase = {
    apps: [{}],
    initializeApp() {},
    firestore: () => db,
    database: () => ({ ref: makeRtdbRef }),
    auth: Object.assign(() => auth, { GoogleAuthProvider }),
  };
  console.info('[Tank Royale] Using mock Firebase as', auth.currentUser ? auth.currentUser.email : 'signed out');
})();
