/**
 * Isolated Student Data & Secrets Loader (FERPA / PAYG Guard)
 *
 * Credentials and private student files live OUTSIDE the public coding repository
 * and are only exposed when STUDENT_SECRETS_DIR / STUDENT_DATA_DIR are exported
 * (set automatically by the Antigravity (PAYG) launcher and cron-sync.sh).
 *
 * Intentionally fail-closed when run from a Consumer coding session.
 */

const fs = require('fs');
const path = require('path');

function requireEnvDir(varName) {
  const dir = process.env[varName];
  if (!dir) {
    console.error(
      `\n🔒 ISOLATION GUARD: ${varName} is not set.\n` +
      `   Student data & live Firebase/Classroom credentials are restricted to Antigravity (PAYG).\n` +
      `   Launch "Antigravity (PAYG)" (or run via cron-sync.sh) to execute student-data scripts.\n`
    );
    process.exit(1);
  }
  if (!fs.existsSync(dir)) {
    console.error(`❌ ERROR: ${varName} directory does not exist: ${dir}`);
    process.exit(1);
  }
  return dir;
}

function getSecretsDir() {
  return requireEnvDir('STUDENT_SECRETS_DIR');
}

function getDataDir() {
  return requireEnvDir('STUDENT_DATA_DIR');
}

function getEnvPath() {
  return path.join(getSecretsDir(), 'sync-classroom.env');
}

function loadEnv() {
  const envPath = getEnvPath();
  require('dotenv').config({ path: envPath });
  return envPath;
}

function getServiceAccountPath() {
  const secretsDir = getSecretsDir();
  const files = fs.readdirSync(secretsDir);
  const saFile = files.find(f => f.includes('firebase-adminsdk') && f.endsWith('.json'));
  if (!saFile) {
    console.error(`❌ ERROR: Firebase service account key not found in ${secretsDir}`);
    process.exit(1);
  }
  return path.join(secretsDir, saFile);
}

function getOAuthCredentials() {
  const secretsDir = getSecretsDir();
  try {
    const files = fs.readdirSync(secretsDir);
    const secretFile = files.find(f => f.startsWith('client_secret_') && f.endsWith('.json'));
    if (secretFile) {
      const raw = fs.readFileSync(path.join(secretsDir, secretFile), 'utf8');
      const data = JSON.parse(raw);
      const credentials = data.web || data.installed;
      if (credentials) {
        const redirectUri =
          credentials.redirect_uris?.[0] ||
          `http://localhost:${process.env.PORT || 3000}/oauth2callback`;
        return {
          clientId: credentials.client_id,
          clientSecret: credentials.client_secret,
          redirectUri
        };
      }
    }
  } catch (e) {
    console.warn('Note: Could not read client_secret JSON:', e.message);
  }

  return {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    redirectUri: `http://localhost:${process.env.PORT || 3000}/oauth2callback`
  };
}

function getPrivatePath(...segments) {
  return path.join(getDataDir(), ...segments);
}

module.exports = {
  getSecretsDir,
  getDataDir,
  getEnvPath,
  loadEnv,
  getServiceAccountPath,
  getOAuthCredentials,
  getPrivatePath
};
