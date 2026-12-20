const admin = require('firebase-admin');
const fs = require('fs');
const path = require('path');

const { getServiceAccountPath, getPrivatePath } = require('./secrets-loader');

const serviceAccountPath = getServiceAccountPath();
const serviceAccount = require(serviceAccountPath);
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}
const db = admin.firestore();

// Student list lives in the isolated private vault (FERPA): $STUDENT_DATA_DIR/local/pruned-students.json
// Format: [{ "id": "<studentId>", "name": "<full name>", "period": <n> }, ...]
const studentsToPrune = require(getPrivatePath('local', 'pruned-students.json'));

async function prune() {
  console.log('1. Fetching current records for backup...');
  const backupData = [];

  for (const s of studentsToPrune) {
    const docRef = db.collection('roster').doc(s.id);
    const docSnap = await docRef.get();
    if (docSnap.exists) {
      backupData.push({
        id: docSnap.id,
        data: docSnap.data(),
        prunedAt: new Date().toISOString()
      });
      console.log(`  - Backed up: ${s.name} (${s.id}) [P${s.period}]`);
    } else {
      console.warn(`  - Warning: Doc ${s.id} not found in Firestore.`);
    }
  }

  const backupPath = path.join(__dirname, 'backup-pruned-students-2026-10-06.json');
  fs.writeFileSync(backupPath, JSON.stringify(backupData, null, 2), 'utf8');
  console.log(`\n✅ Backup successfully written to ${backupPath} (${backupData.length} records).\n`);

  console.log('2. Deleting records from Firestore collection "roster"...');
  const batch = db.batch();
  for (const item of backupData) {
    const ref = db.collection('roster').doc(item.id);
    batch.delete(ref);
  }
  await batch.commit();
  console.log(`✅ Successfully deleted ${backupData.length} students from "roster" collection.`);
}

prune().catch(err => {
  console.error('Prune failed:', err);
  process.exit(1);
});
