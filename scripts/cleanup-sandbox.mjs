import { existsSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const live = resolve(process.env.SQLITE_DB_PATH || 'data/mavvix-demo.sqlite');
const sandbox = resolve(process.env.MAVVIX_SANDBOX_DB_PATH || join(dirname(live), 'mavvix-sandbox.sqlite'));
if (!existsSync(sandbox)) {
  console.log('Sandbox has not been created yet.');
  process.exit(0);
}

const sandboxStat = statSync(sandbox, { bigint: true });
const liveStat = existsSync(live) ? statSync(live, { bigint: true }) : null;
if (live.toLowerCase() === sandbox.toLowerCase() ||
  (liveStat && liveStat.dev === sandboxStat.dev && liveStat.ino === sandboxStat.ino)) {
  throw new Error('Sandbox and owner database must be separate files');
}

const db = new DatabaseSync(sandbox);
try {
  db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
  const names = db.prepare("SELECT name FROM sqlite_schema WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all();
  if (names.map(row => row.name).join(',') !== 'sandbox_sessions,sandbox_workspaces') {
    throw new Error('Database does not match the sandbox schema');
  }
  const { changes } = db.prepare('DELETE FROM sandbox_sessions WHERE expires_at <= ?').run(Date.now());
  console.log(`Removed ${changes} expired sandbox sessions and their workspaces.`);
} finally {
  db.close();
}
