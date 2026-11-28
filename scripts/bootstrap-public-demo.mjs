import { DatabaseSync } from 'node:sqlite';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import bcrypt from 'bcryptjs';

const demo = JSON.parse(readFileSync(new URL('../src/lib/security/public-demo.json', import.meta.url), 'utf8'));
const dbPath = process.env.SQLITE_DB_PATH;
if (process.env.DEMO_MODE !== 'true') throw new Error('DEMO_MODE must be true');
if (!dbPath || !existsSync(dbPath)) throw new Error('Existing SQLITE_DB_PATH required');
const db = new DatabaseSync(dbPath);
db.exec('PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;');
try {
  db.exec('BEGIN IMMEDIATE');
  const existing = db.prepare('SELECT id, role, active, password_hash FROM admin_users WHERE email = ?').get(demo.email);
  const unchanged = existing && existing.role === 'viewer' && existing.active === 1 && bcrypt.compareSync(demo.password, existing.password_hash);
  if (!unchanged) {
    const hash = bcrypt.hashSync(demo.password, 12);
    db.prepare("INSERT INTO admin_users (id,email,password_hash,role,active) VALUES (?,?,?,'viewer',1) ON CONFLICT(email) DO UPDATE SET password_hash=excluded.password_hash,role='viewer',active=1").run(randomUUID(), demo.email, hash);
    db.prepare('DELETE FROM admin_sessions WHERE admin_id IN (SELECT id FROM admin_users WHERE email = ?)').run(demo.email);
  }
  const row = db.prepare('SELECT email,role,active,password_hash FROM admin_users WHERE email = ?').get(demo.email);
  if (!row || row.role !== 'viewer' || row.active !== 1 || !bcrypt.compareSync(demo.password,row.password_hash)) throw new Error('Demo verification failed');
  db.exec('COMMIT');
  console.log('Public demo ready:', row.email, row.role, 'active=' + row.active);
} catch (error) {
  db.exec('ROLLBACK');
  throw error;
} finally { db.close(); }
