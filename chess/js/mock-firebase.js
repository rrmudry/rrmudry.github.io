// Test-only stand-in for the Firebase compat API (loaded only with ?mock=1&user=NAME).
// Tabs in the same browser share state through localStorage, so two tabs = two players.
(function () {
  'use strict';
  const KEY = 'chessmock:';
  const params = new URLSearchParams(location.search);
  const who = (params.get('user') || 'player1').toLowerCase().replace(/[^a-z0-9_-]/g, '') || 'player1';
  const clone = (v) => JSON.parse(JSON.stringify(v));
  const listeners = new Set();

  const read = (path) => {
    const v = localStorage.getItem(KEY + path);
    return v ? JSON.parse(v) : undefined;
  };
  const write = (path, data) => {
    if (data === undefined) localStorage.removeItem(KEY + path);
    else localStorage.setItem(KEY + path, JSON.stringify(data));
    notify();
  };
  const notify = () => setTimeout(() => listeners.forEach((l) => l.fire()), 0);
  window.addEventListener('storage', (e) => {
    if (e.key && e.key.startsWith(KEY)) notify();
  });

  const setPath = (obj, path, val) => {
    const parts = path.split('.');
    let o = obj;
    for (let i = 0; i < parts.length - 1; i++) {
      if (typeof o[parts[i]] !== 'object' || o[parts[i]] === null) o[parts[i]] = {};
      o = o[parts[i]];
    }
    o[parts[parts.length - 1]] = val;
  };

  class DocSnap {
    constructor(id, ref, d) {
      this.id = id;
      this.ref = ref;
      this._d = d;
      this.exists = d !== undefined;
    }
    data() {
      return this._d === undefined ? undefined : clone(this._d);
    }
  }

  const watch = (snapshot, cb) => {
    let last;
    const l = {
      fire: () => {
        const s = snapshot();
        const k = JSON.stringify(s.key);
        if (k !== last) {
          last = k;
          cb(s.value);
        }
      },
    };
    listeners.add(l);
    setTimeout(l.fire, 0);
    return () => listeners.delete(l);
  };

  class DocRef {
    constructor(path) {
      this.path = path;
      this.id = path.split('/').pop();
    }
    collection(n) {
      return new ColRef(this.path + '/' + n);
    }
    snap() {
      return new DocSnap(this.id, this, read(this.path));
    }
    async get() {
      return this.snap();
    }
    async set(d, opt) {
      const base = opt && opt.merge ? read(this.path) || {} : {};
      write(this.path, { ...base, ...clone(d) });
    }
    async update(d) {
      const cur = read(this.path);
      if (!cur) throw new Error('mock: no document to update at ' + this.path);
      for (const [k, v] of Object.entries(clone(d))) setPath(cur, k, v);
      write(this.path, cur);
    }
    async delete() {
      write(this.path, undefined);
    }
    onSnapshot(cb) {
      return watch(() => ({ key: read(this.path) || null, value: this.snap() }), cb);
    }
  }

  class Query {
    constructor(path, filters = []) {
      this.path = path;
      this.filters = filters;
    }
    where(f, op, v) {
      return new Query(this.path, [...this.filters, [f, op, v]]);
    }
    limit() {
      return this;
    }
    docs() {
      const pre = KEY + this.path + '/';
      const out = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (!k || !k.startsWith(pre) || k.slice(pre.length).includes('/')) continue;
        const ref = new DocRef(k.slice(KEY.length));
        const d = read(ref.path);
        if (!d) continue;
        const ok = this.filters.every(([f, op, v]) =>
          op === '==' ? d[f] === v : op === 'array-contains' ? (d[f] || []).includes(v) : true
        );
        if (ok) out.push(new DocSnap(ref.id, ref, d));
      }
      return out.sort((a, b) => (a.id < b.id ? -1 : 1));
    }
    async get() {
      const docs = this.docs();
      return { docs, empty: !docs.length, size: docs.length };
    }
    onSnapshot(cb) {
      return watch(
        () => {
          const docs = this.docs();
          return { key: docs.map((d) => [d.id, d._d]), value: { docs, empty: !docs.length, size: docs.length } };
        },
        cb
      );
    }
  }

  class ColRef extends Query {
    doc(id) {
      return new DocRef(this.path + '/' + (id || Math.random().toString(36).slice(2, 12)));
    }
  }

  const db = {
    collection: (p) => new ColRef(p),
    async runTransaction(fn) {
      const ops = [];
      const tx = {
        get: (r) => r.get(),
        update: (r, d) => {
          ops.push(() => r.update(d));
          return tx;
        },
        set: (r, d, o) => {
          ops.push(() => r.set(d, o));
          return tx;
        },
        delete: (r) => {
          ops.push(() => r.delete());
          return tx;
        },
      };
      const res = await fn(tx);
      for (const op of ops) await op();
      return res;
    },
  };

  const user = { uid: 'mock-' + who, isAnonymous: true };
  const auth = {
    currentUser: params.get('signedout') ? null : user,
    onAuthStateChanged(cb) {
      setTimeout(() => cb(auth.currentUser), 0);
      return () => {};
    },
    async signInAnonymously() {
      auth.currentUser = user;
      return { user };
    },
  };

  const apps = [];
  window.firebase = {
    apps,
    initializeApp(cfg, name) {
      const appName = name || '[DEFAULT]';
      const existing = apps.find((a) => a.name === appName);
      if (existing) return existing;
      const app = { name: appName, firestore: () => db, auth: () => auth };
      apps.push(app);
      return app;
    },
  };
  console.info('[Classroom Chess] Using mock Firebase (anonymous) as', user.uid);
})();
