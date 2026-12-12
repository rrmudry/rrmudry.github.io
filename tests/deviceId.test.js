// Tests for assets/device-id.js: the shared device check adds device fields to student saves only.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function load() {
  const calls = [];
  function DocumentReference(p) { this.path = p; }
  DocumentReference.prototype.set = function (data, opts) { calls.push({ kind: 'set', path: this.path, data, opts }); return Promise.resolve(); };
  DocumentReference.prototype.update = function (data) { calls.push({ kind: 'update', path: this.path, data }); return Promise.resolve(); };
  function WriteBatch() {}
  WriteBatch.prototype.set = function (ref, data, opts) { calls.push({ kind: 'batch', path: ref.path, data, opts }); return this; };
  const store = {};
  const window = {
    firebase: { firestore: { DocumentReference, WriteBatch, FieldValue: { serverTimestamp: () => 'SERVER_TS' } } }
  };
  const ctx = {
    window,
    navigator: { userAgent: 'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36' },
    screen: { width: 1366, height: 768 },
    localStorage: { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); } },
    crypto: { getRandomValues: a => { for (let i = 0; i < a.length; i++) a[i] = i * 17 + 3; return a; } },
    Intl,
    document: { readyState: 'complete', querySelector: () => null, createElement: () => ({ style: {} }) },
    setInterval, clearInterval, Date, Math, Object, Array, Number, String, Uint8Array, RegExp, JSON, Promise
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'assets', 'device-id.js'), 'utf8'), ctx);
  return { window, DocumentReference, WriteBatch, calls, store };
}

describe('shared device check (assets/device-id.js)', () => {
  test('creates one stable device id and reads the device type', () => {
    const { window, store } = load();
    expect(window.MudryDevice.id).toMatch(/^d[0-9a-f]{16}$/);
    expect(store.mudry_device_id).toBe(window.MudryDevice.id);
    expect(window.MudryDevice.info.os).toBe('ChromeOS');
    expect(window.MudryDevice.info.browser).toBe('Chrome');
    expect(window.MudryDevice.info.screen).toBe('1366x768');
  });

  test('adds device and device history to merged student saves', async () => {
    const { window, DocumentReference, calls } = load();
    const ref = new DocumentReference('student_results/unit3_day14_jumpeez_lab/students/123456');
    await ref.set({ score: 9 }, { merge: true });
    const c = calls[0];
    expect(c.data.score).toBe(9);
    expect(c.data.device.id).toBe(window.MudryDevice.id);
    expect(c.data.deviceSeen[window.MudryDevice.id].last).toBe('SERVER_TS');
  });

  test('a full overwrite keeps only the current device; updates use a dot path', async () => {
    const { window, DocumentReference, calls } = load();
    const ref = new DocumentReference('practice_results/unit2_x/students/123456');
    await ref.set({ score: 5 });
    expect(calls[0].data.device.id).toBe(window.MudryDevice.id);
    expect(calls[0].data.deviceSeen).toBeUndefined();
    await ref.update({ score: 6 });
    expect(calls[1].data[`deviceSeen.${window.MudryDevice.id}`].os).toBe('ChromeOS');
  });

  test('never touches other collections (shared group data, bell-ringers, teacher docs)', async () => {
    const { DocumentReference, WriteBatch, calls } = load();
    await new DocumentReference('jumpeez_groups/4_123456').set({ leaderId: '123456' }, { merge: true });
    await new DocumentReference('bellringers/123456_2026-12-11').set({ studentId: '123456' });
    await new DocumentReference('student_results/unit3_day14_jumpeez_lab').set({ title: 'x' }, { merge: true });
    new WriteBatch().set(new DocumentReference('roster/123456'), { a: 1 });
    calls.forEach(c => { expect(c.data.device).toBeUndefined(); expect(c.data.deviceSeen).toBeUndefined(); });
  });
});
