// Modular Firebase v10.14.1 -> Compat Facade for Classroom Chess Arena
// Eliminates iOS Safari IndexedDB deadlocks (Auth uses localStorage/session/memory;
// Firestore uses memoryLocalCache) and forces long-polling on Apple WebKit.
(async function () {
  'use strict';

  if (new URLSearchParams(location.search).has('mock')) {
    return;
  }

  const SDK_BASE = 'https://www.gstatic.com/firebasejs/10.14.1/';
  const ua = navigator.userAgent || '';
  const isAppleWebKit = /iPad|iPhone|iPod/i.test(ua)
    || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1)
    || (/Safari/i.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|EdgiOS|Android/i.test(ua));

  try {
    const [appMod, authMod, fsMod] = await Promise.all([
      import(SDK_BASE + 'firebase-app.js'),
      import(SDK_BASE + 'firebase-auth.js'),
      import(SDK_BASE + 'firebase-firestore.js')
    ]);

    const wrapDocSnap = (snap) => ({
      id: snap.id,
      exists: snap.exists(),
      data: () => snap.data()
    });

    const wrapQuerySnap = (snap) => {
      const docs = snap.docs.map(wrapDocSnap);
      return { docs, empty: docs.length === 0, size: docs.length };
    };

    const wrapAuth = (authInst) => ({
      get currentUser() {
        return authInst.currentUser;
      },
      onAuthStateChanged(cb, errCb) {
        return authMod.onAuthStateChanged(authInst, cb, errCb);
      },
      signInAnonymously() {
        return authMod.signInAnonymously(authInst);
      }
    });

    const wrapFirestore = (dbInst) => {
      const makeDocRef = (colPath, id) => {
        const ref = id
          ? fsMod.doc(dbInst, colPath, id)
          : fsMod.doc(fsMod.collection(dbInst, colPath));

        return {
          _ref: ref,
          id: ref.id,
          collection(sub) {
            return makeColRef(colPath + '/' + ref.id + '/' + sub);
          },
          async get() {
            return wrapDocSnap(await fsMod.getDoc(ref));
          },
          set(data, opt) {
            return opt ? fsMod.setDoc(ref, data, opt) : fsMod.setDoc(ref, data);
          },
          update(data) {
            return fsMod.updateDoc(ref, data);
          },
          delete() {
            return fsMod.deleteDoc(ref);
          },
          onSnapshot(cb, errCb) {
            return fsMod.onSnapshot(ref, (snap) => cb(wrapDocSnap(snap)), errCb);
          }
        };
      };

      const makeQuery = (colPath, filters = []) => {
        const buildQuery = () => {
          const base = fsMod.collection(dbInst, colPath);
          if (!filters.length) return base;
          return fsMod.query(base, ...filters.map(([f, op, v]) => fsMod.where(f, op, v)));
        };

        return {
          where(f, op, v) {
            return makeQuery(colPath, [...filters, [f, op, v]]);
          },
          async get() {
            return wrapQuerySnap(await fsMod.getDocs(buildQuery()));
          },
          onSnapshot(cb, errCb) {
            return fsMod.onSnapshot(buildQuery(), (snap) => cb(wrapQuerySnap(snap)), errCb);
          }
        };
      };

      const makeColRef = (colPath) => ({
        ...makeQuery(colPath, []),
        doc(id) {
          return makeDocRef(colPath, id);
        }
      });

      return {
        collection(colPath) {
          return makeColRef(colPath);
        },
        runTransaction(fn) {
          return fsMod.runTransaction(dbInst, (tx) => {
            const txFacade = {
              async get(docFacade) {
                return wrapDocSnap(await tx.get(docFacade._ref));
              },
              update(docFacade, data) {
                tx.update(docFacade._ref, data);
                return txFacade;
              },
              set(docFacade, data, opt) {
                if (opt) tx.set(docFacade._ref, data, opt);
                else tx.set(docFacade._ref, data);
                return txFacade;
              },
              delete(docFacade) {
                tx.delete(docFacade._ref);
                return txFacade;
              }
            };
            return fn(txFacade);
          });
        }
      };
    };

    const apps = [];
    const facade = {
      apps,
      initializeApp(cfg, name) {
        const appName = name || '[DEFAULT]';
        const existing = apps.find((a) => a.name === appName);
        if (existing) return existing;

        const mApp = appMod.getApps().find((a) => a.name === appName)
          || appMod.initializeApp(cfg, appName);

        // Neutralize @firebase/app's IndexedDB-backed heartbeat probe before Auth/Firestore init
        // so WebKit IndexedDB locks can never hang signInAnonymously() / getHeartbeatsHeader().
        try {
          const hbProvider = mApp.container && mApp.container.getProvider && mApp.container.getProvider('heartbeat');
          if (hbProvider) {
            const noopHb = {
              async triggerHeartbeat() {},
              async getHeartbeatsHeader() { return ''; }
            };
            if (hbProvider.instances && typeof hbProvider.instances.set === 'function') {
              hbProvider.instances.set('[DEFAULT]', noopHb);
            } else {
              const existingHb = hbProvider.getImmediate && hbProvider.getImmediate({ optional: true });
              if (existingHb) {
                existingHb.triggerHeartbeat = noopHb.triggerHeartbeat;
                existingHb.getHeartbeatsHeader = noopHb.getHeartbeatsHeader;
              }
            }
          }
        } catch (e) {}

        let authInst;
        try {
          authInst = authMod.initializeAuth(mApp, {
            persistence: [
              authMod.browserLocalPersistence,
              authMod.browserSessionPersistence,
              authMod.inMemoryPersistence
            ]
          });
        } catch (e) {
          authInst = authMod.getAuth(mApp);
        }

        let dbInst;
        try {
          dbInst = fsMod.initializeFirestore(
            mApp,
            isAppleWebKit
              ? {
                  localCache: fsMod.memoryLocalCache(),
                  experimentalForceLongPolling: true,
                  useFetchStreams: false
                }
              : {
                  localCache: fsMod.memoryLocalCache(),
                  experimentalAutoDetectLongPolling: true
                }
          );
        } catch (e) {
          dbInst = fsMod.getFirestore(mApp);
        }

        const authFacade = wrapAuth(authInst);
        const dbFacade = wrapFirestore(dbInst);
        const wrappedApp = {
          name: appName,
          auth: () => authFacade,
          firestore: () => dbFacade
        };
        apps.push(wrappedApp);
        return wrappedApp;
      }
    };

    window.firebase = facade;
    if (window.__resolveChessFirebase) window.__resolveChessFirebase(facade);
  } catch (err) {
    console.warn('[Classroom Chess] Firebase bridge failed to initialize:', err);
    if (window.__rejectChessFirebase) window.__rejectChessFirebase(err);
  }
})();
