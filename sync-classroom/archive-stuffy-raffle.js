#!/usr/bin/env node
/**
 * Stuffy Adoption Raffle — Complete Archival & Cloud Vault Backup CLI
 * firestore-audit: teacher-only
 *
 * Exports all Firestore raffle collections (`stuffy_raffle_entries`,
 * `stuffy_raffle_tallies`, `stuffy_raffle_config`, `stuffy_raffle_items`)
 * plus the 49-item `STUFFY_CATALOG`:
 *   1. Local gitignored directory: `sync-classroom/local/stuffy-raffle-archive-YYYY-MM-DD/`
 *      (kept strictly gitignored so student FERPA PII is never pushed to public GitHub)
 *      - Verbatim JSON snapshot (with exact Firestore seconds/nanoseconds + ISO strings)
 *      - Student submissions CSV (sorted by Period 0-6, then Name)
 *      - Per-stuffy jar breakdown CSV (#1-#49)
 *      - Drawn winners CSV (if winners exist in `stuffy_raffle_config/draw_results`)
 *      - Emergency restore script (`restore-stuffy-raffle.js`, dry-run by default)
 *      - `SHA256SUMS.txt` cryptographic integrity manifest
 *      - Marks data snapshot files read-only (`0444`) on disk
 *   2. Cloud Firestore admin-only vault (`stuffy_raffle_archives/`):
 *      - Preserves immutable `closed_snapshot_<DATE>`
 *      - Saves `post_draw_snapshot_<DATE>` whenever drawn winners are present
 *
 * Usage:
 *   cd sync-classroom && npm run archive:raffle
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const vm = require('vm');
const admin = require('firebase-admin');

const { getServiceAccountPath, getPrivatePath } = require('./secrets-loader');
const SA_PATH = getServiceAccountPath();

if (!fs.existsSync(SA_PATH)) {
  console.error('❌ Service account key not found at:', SA_PATH);
  process.exit(1);
}

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(require(SA_PATH))
  });
}
const db = admin.firestore();

const nowPst = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Los_Angeles' });
const DATE_TAG = process.env.ARCHIVE_DATE || nowPst;
const DATE_DOC_KEY = DATE_TAG.replace(/-/g, '_');
const ARCHIVE_DIR = getPrivatePath('local', `stuffy-raffle-archive-${DATE_TAG}`);

function serializeFirestoreValue(val) {
  if (val === null || val === undefined) return val;
  if (
    val instanceof admin.firestore.Timestamp ||
    (typeof val === 'object' && typeof val.toDate === 'function' && '_seconds' in val)
  ) {
    return {
      _type: 'Timestamp',
      _seconds: val._seconds,
      _nanoseconds: val._nanoseconds,
      iso: val.toDate().toISOString()
    };
  }
  if (Array.isArray(val)) return val.map(serializeFirestoreValue);
  if (typeof val === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = serializeFirestoreValue(v);
    }
    return out;
  }
  return val;
}

function formatPst(tsOrMs) {
  if (!tsOrMs) return '';
  const iso = typeof tsOrMs === 'number' ? new Date(tsOrMs).toISOString() : tsOrMs.iso;
  if (!iso) return '';
  return (
    new Date(iso).toLocaleString('en-US', {
      timeZone: 'America/Los_Angeles',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true
    }) + ' PST'
  );
}

function csvCell(v) {
  const s = v === null || v === undefined ? '' : String(v);
  return `"${s.replace(/"/g, '""')}"`;
}

function sha256File(filePath) {
  const buf = fs.readFileSync(filePath);
  return crypto.createHash('sha256').update(buf).digest('hex');
}

async function run() {
  fs.mkdirSync(ARCHIVE_DIR, { recursive: true });

  // Load static catalog from stuffy-raffle/stuffies.js
  const stuffiesPath = path.join(REPO_ROOT, 'stuffy-raffle', 'stuffies.js');
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(stuffiesPath, 'utf8'), sandbox);
  const staticCatalog = Array.isArray(sandbox.window.STUFFY_CATALOG) ? sandbox.window.STUFFY_CATALOG : [];

  // Fetch all 4 collections from Firestore
  const [entriesSnap, talliesSnap, configSnap, itemsSnap] = await Promise.all([
    db.collection('stuffy_raffle_entries').get(),
    db.collection('stuffy_raffle_tallies').get(),
    db.collection('stuffy_raffle_config').get(),
    db.collection('stuffy_raffle_items').get()
  ]);

  const entries = {};
  entriesSnap.forEach((doc) => {
    entries[doc.id] = serializeFirestoreValue(doc.data());
  });

  const tallies = {};
  talliesSnap.forEach((doc) => {
    tallies[doc.id] = serializeFirestoreValue(doc.data());
  });

  const config = {};
  configSnap.forEach((doc) => {
    config[doc.id] = serializeFirestoreValue(doc.data());
  });

  const items = {};
  itemsSnap.forEach((doc) => {
    items[doc.id] = serializeFirestoreValue(doc.data());
  });

  const activeCatalog =
    Object.keys(items).length > 0
      ? Object.entries(items).map(([id, data]) => ({ id, ...data }))
      : staticCatalog;
  const catalogById = new Map(activeCatalog.map((s) => [s.id, s]));

  // Compute summary stats
  const allEntryList = Object.entries(entries).map(([docId, data]) => ({ docId, ...data }));
  const activeStudentEntries = allEntryList.filter((e) => Array.isArray(e.slots) && e.slots.length > 0);
  const clearedEntries = allEntryList.filter((e) => !Array.isArray(e.slots) || e.slots.length === 0);
  const totalTickets = activeStudentEntries.reduce((sum, e) => sum + e.slots.length, 0);
  const winnersMap = (config.draw_results && config.draw_results.winners) || {};
  const winnersList = Object.values(winnersMap);

  const byPeriod = {};
  activeStudentEntries.forEach((e) => {
    const pKey = e.class_period !== null && e.class_period !== undefined ? `Period ${e.class_period}` : 'Other';
    if (!byPeriod[pKey]) byPeriod[pKey] = { students: 0, tickets: 0 };
    byPeriod[pKey].students += 1;
    byPeriod[pKey].tickets += e.slots.length;
  });

  const archivedAtIso = new Date().toISOString();

  const snapshotPayload = {
    meta: {
      projectId: 'site-6e500',
      archivedAt: archivedAtIso,
      raffleStatusAtArchive: config.settings ? config.settings.status : 'unknown',
      maxTicketsAtArchive: config.settings ? config.settings.maxTickets : 5,
      counts: {
        totalEntryDocs: allEntryList.length,
        activeStudentSubmissions: activeStudentEntries.length,
        clearedOrEmptyDocs: clearedEntries.length,
        totalTicketsSubmitted: totalTickets,
        drawnWinnersCount: winnersList.length,
        tallyDocs: Object.keys(tallies).length,
        configDocs: Object.keys(config).length,
        firestoreItemDocs: Object.keys(items).length,
        catalogItems: activeCatalog.length
      },
      byPeriod
    },
    collections: {
      stuffy_raffle_config: config,
      stuffy_raffle_entries: entries,
      stuffy_raffle_tallies: tallies,
      stuffy_raffle_items: items
    },
    catalogSnapshot: activeCatalog
  };

  const jsonFile = path.join(ARCHIVE_DIR, `stuffy_raffle_full_snapshot_${DATE_TAG}.json`);
  const studentsCsvFile = path.join(ARCHIVE_DIR, `stuffy_raffle_student_submissions_${DATE_TAG}.csv`);
  const jarsCsvFile = path.join(ARCHIVE_DIR, `stuffy_raffle_jars_by_stuffy_${DATE_TAG}.csv`);
  const winnersCsvFile = path.join(ARCHIVE_DIR, `stuffy_raffle_winners_${DATE_TAG}.csv`);
  const sumsFile = path.join(ARCHIVE_DIR, 'SHA256SUMS.txt');
  const restoreFile = path.join(ARCHIVE_DIR, 'restore-stuffy-raffle.js');

  for (const f of [jsonFile, studentsCsvFile, jarsCsvFile, winnersCsvFile, sumsFile]) {
    if (fs.existsSync(f)) fs.chmodSync(f, 0o644);
  }

  // 1. Write full JSON snapshot
  fs.writeFileSync(jsonFile, JSON.stringify(snapshotPayload, null, 2), 'utf8');

  // 2. Write student submissions CSV
  const sortedStudents = activeStudentEntries.slice().sort((a, b) => {
    const pa = a.class_period !== null && a.class_period !== undefined ? Number(a.class_period) : 99;
    const pb = b.class_period !== null && b.class_period !== undefined ? Number(b.class_period) : 99;
    if (pa !== pb) return pa - pb;
    return String(a.student_name || '').localeCompare(String(b.student_name || ''));
  });

  const studentCsvRows = [
    [
      'Period',
      'Student ID',
      'Student Name',
      'Email',
      'Total Tickets',
      'Stuffy Picks (Readable)',
      'Raw Slot IDs',
      'Note',
      'Submitted At (PST)',
      'Updated At (PST)',
      'Auth UID'
    ]
      .map(csvCell)
      .join(',')
  ];

  sortedStudents.forEach((e) => {
    const counts = {};
    e.slots.forEach((sid) => {
      counts[sid] = (counts[sid] || 0) + 1;
    });
    const picksReadable = Object.entries(counts)
      .map(([sid, cnt]) => {
        const st = catalogById.get(sid);
        return st ? `#${st.number} ${st.name} (x${cnt})` : `${sid} (x${cnt})`;
      })
      .join('; ');

    studentCsvRows.push(
      [
        e.class_period !== null && e.class_period !== undefined ? `P${e.class_period}` : 'Other',
        e.student_id || e.docId,
        e.student_name || '',
        e.email || '',
        e.slots.length,
        picksReadable,
        e.slots.join(' | '),
        e.note || '',
        formatPst(e.submittedAt),
        formatPst(e.updatedAt),
        e.uid || ''
      ]
        .map(csvCell)
        .join(',')
    );
  });
  fs.writeFileSync(studentsCsvFile, studentCsvRows.join('\n') + '\n', 'utf8');

  // 3. Write per-stuffy jar summary CSV
  const sortedCatalog = activeCatalog.slice().sort((a, b) => (Number(a.number) || 0) - (Number(b.number) || 0));
  const jarCsvRows = [
    ['Stuffy #', 'Stuffy ID', 'Stuffy Name', 'Size', 'Total Tickets in Jar', 'Distinct Students', 'Entrants Breakdown']
      .map(csvCell)
      .join(',')
  ];

  sortedCatalog.forEach((st) => {
    const entrants = [];
    let jarTickets = 0;
    sortedStudents.forEach((e) => {
      const c = e.slots.filter((sid) => sid === st.id).length;
      if (c > 0) {
        jarTickets += c;
        const pLabel = e.class_period !== null && e.class_period !== undefined ? `P${e.class_period}` : 'Other';
        entrants.push(`${e.student_name} [${e.student_id}, ${pLabel}] x${c}`);
      }
    });
    jarCsvRows.push(
      [st.number, st.id, st.name, st.size || '', jarTickets, entrants.length, entrants.join('; ')].map(csvCell).join(',')
    );
  });
  fs.writeFileSync(jarsCsvFile, jarCsvRows.join('\n') + '\n', 'utf8');

  // 4. Write drawn winners CSV (if winners have been drawn)
  const filesToHash = [
    path.basename(jsonFile),
    path.basename(studentsCsvFile),
    path.basename(jarsCsvFile)
  ];

  if (winnersList.length > 0) {
    const sortedWinners = winnersList.slice().sort((a, b) => {
      const pa = a.period !== null && a.period !== undefined ? Number(a.period) : 99;
      const pb = b.period !== null && b.period !== undefined ? Number(b.period) : 99;
      if (pa !== pb) return pa - pb;
      return (Number(a.stuffyNumber) || 0) - (Number(b.stuffyNumber) || 0);
    });
    const winnerRows = [
      ['Period', 'Student ID', 'Student Name', 'Stuffy #', 'Stuffy ID', 'Stuffy Name', 'Tickets In Jar', 'Second Chance', 'Handed Out', 'Drawn At (PST)']
        .map(csvCell)
        .join(',')
    ];
    sortedWinners.forEach((w) => {
      winnerRows.push(
        [
          w.period !== null && w.period !== undefined ? `P${w.period}` : 'Other',
          w.studentId || '',
          w.studentName || '',
          w.stuffyNumber || '',
          w.stuffyId || '',
          w.stuffyName || '',
          w.ticketCount ?? 0,
          w.isSecondChance ? 'Yes' : 'No',
          w.handedOut ? 'Yes' : 'No',
          formatPst(w.drawnAt)
        ]
          .map(csvCell)
          .join(',')
      );
    });
    fs.writeFileSync(winnersCsvFile, winnerRows.join('\n') + '\n', 'utf8');
    filesToHash.push(path.basename(winnersCsvFile));
  }

  // 5. Write emergency restore utility (dry-run by default)
  const restoreScript = `#!/usr/bin/env node
/**
 * Emergency Restore Utility — Stuffy Adoption Raffle (${DATE_TAG})
 *
 * Dry-run by default! Inspects live Firestore vs the archived snapshot and reports
 * any missing or modified student entries/tallies.
 * Pass \`--confirm\` to restore missing/modified student entries & tallies back to Firestore.
 */
const fs = require('fs');
const path = require('path');
const admin = require('firebase-admin');

const CONFIRM = process.argv.includes('--confirm');
const SECRETS_DIR = process.env.STUDENT_SECRETS_DIR || path.resolve(__dirname, '..', '..', 'secrets');
const saFile = fs.readdirSync(SECRETS_DIR).find(f => f.includes('firebase-adminsdk') && f.endsWith('.json'));
const SA_PATH = path.join(SECRETS_DIR, saFile);
const SNAPSHOT_FILE = path.join(__dirname, 'stuffy_raffle_full_snapshot_${DATE_TAG}.json');

admin.initializeApp({ credential: admin.credential.cert(require(SA_PATH)) });
const db = admin.firestore();

function reviveTimestamps(val) {
  if (val === null || val === undefined) return val;
  if (Array.isArray(val)) return val.map(reviveTimestamps);
  if (typeof val === 'object') {
    if (val._type === 'Timestamp' && typeof val._seconds === 'number') {
      return new admin.firestore.Timestamp(val._seconds, val._nanoseconds || 0);
    }
    const out = {};
    for (const [k, v] of Object.entries(val)) out[k] = reviveTimestamps(v);
    return out;
  }
  return val;
}

(async () => {
  const snap = JSON.parse(fs.readFileSync(SNAPSHOT_FILE, 'utf8'));
  const archivedEntries = snap.collections.stuffy_raffle_entries;
  const archivedTallies = snap.collections.stuffy_raffle_tallies;

  const liveEntriesSnap = await db.collection('stuffy_raffle_entries').get();
  const liveMap = new Map();
  liveEntriesSnap.forEach((d) => liveMap.set(d.id, d.data()));

  let diffs = 0;
  for (const [docId, archData] of Object.entries(archivedEntries)) {
    const live = liveMap.get(docId);
    const archSlots = JSON.stringify(archData.slots || []);
    const liveSlots = live ? JSON.stringify(live.slots || []) : null;
    if (!live || archSlots !== liveSlots) {
      diffs++;
      console.log(\`⚠️ Difference on entry \${docId} (\${archData.student_name}): archived=\${archSlots} vs live=\${liveSlots}\`);
      if (CONFIRM) {
        await db.collection('stuffy_raffle_entries').doc(docId).set(reviveTimestamps(archData));
        console.log(\`   ✅ Restored stuffy_raffle_entries/\${docId}\`);
      }
    }
  }

  if (diffs === 0) {
    console.log('✅ All live student raffle entries match the ${DATE_TAG} archive 100%!');
  } else if (!CONFIRM) {
    console.log(\`\\nDry-run complete (\${diffs} difference(s) found). Re-run with --confirm to restore.\`);
  } else {
    for (const [uid, tData] of Object.entries(archivedTallies)) {
      await db.collection('stuffy_raffle_tallies').doc(uid).set(reviveTimestamps(tData));
    }
    console.log(\`\\n✅ Restored \${diffs} entry doc(s) and synced all \${Object.keys(archivedTallies).length} tally doc(s).\`);
  }
})();
`;
  fs.writeFileSync(restoreFile, restoreScript, { encoding: 'utf8', mode: 0o755 });
  filesToHash.push(path.basename(restoreFile));

  // 6. Compute SHA-256 checksums & lock data files read-only (0444)
  const sumLines = filesToHash.map((fname) => `${sha256File(path.join(ARCHIVE_DIR, fname))}  ${fname}`);
  fs.writeFileSync(sumsFile, sumLines.join('\n') + '\n', 'utf8');

  const toLock = [jsonFile, studentsCsvFile, jarsCsvFile, sumsFile];
  if (fs.existsSync(winnersCsvFile)) toLock.push(winnersCsvFile);
  for (const f of toLock) {
    fs.chmodSync(f, 0o444);
  }

  // 7. Save admin-only Cloud Vault backup in Firestore (`stuffy_raffle_archives/`)
  const snapshotSha256 = sha256File(jsonFile);
  const closedRef = db.collection('stuffy_raffle_archives').doc(`closed_snapshot_${DATE_DOC_KEY}`);
  const closedSnap = await closedRef.get();
  if (!closedSnap.exists) {
    await closedRef.set({
      archivedAt: admin.firestore.FieldValue.serverTimestamp(),
      archivedAtIso,
      sha256OfLocalJson: snapshotSha256,
      meta: snapshotPayload.meta,
      collections: snapshotPayload.collections,
      catalogSnapshot: snapshotPayload.catalogSnapshot
    });
    console.log(`☁️  Saved immutable closed snapshot: stuffy_raffle_archives/closed_snapshot_${DATE_DOC_KEY}`);
  } else {
    console.log(`☁️  Immutable pre-draw snapshot preserved: stuffy_raffle_archives/closed_snapshot_${DATE_DOC_KEY}`);
  }

  if (winnersList.length > 0) {
    const postDrawId = `post_draw_snapshot_${DATE_DOC_KEY}`;
    await db.collection('stuffy_raffle_archives').doc(postDrawId).set({
      archivedAt: admin.firestore.FieldValue.serverTimestamp(),
      archivedAtIso,
      sha256OfLocalJson: snapshotSha256,
      meta: snapshotPayload.meta,
      collections: snapshotPayload.collections,
      catalogSnapshot: snapshotPayload.catalogSnapshot
    });
    console.log(`☁️  Saved post-draw winners snapshot (${winnersList.length} winners): stuffy_raffle_archives/${postDrawId}`);
  }

  console.log('\n====================================================================');
  console.log('✅ STUFFY ADOPTION RAFFLE ARCHIVE COMPLETE');
  console.log('====================================================================');
  console.log('Archive Directory:', ARCHIVE_DIR);
  console.log('Raffle Status:    ', snapshotPayload.meta.raffleStatusAtArchive);
  console.log('Active Students:  ', snapshotPayload.meta.counts.activeStudentSubmissions);
  console.log('Total Tickets:    ', snapshotPayload.meta.counts.totalTicketsSubmitted);
  console.log('Drawn Winners:    ', winnersList.length);
  console.log('Snapshot SHA-256: ', snapshotSha256);
}

run().catch((err) => {
  console.error('❌ Archive failed:', err);
  process.exit(1);
});
