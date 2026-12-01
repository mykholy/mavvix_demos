import { createHash, randomBytes } from 'node:crypto';
import { existsSync, mkdirSync, realpathSync, statSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { defaults as tarotCommerceDefaults, evolve, type Commerce, type Action } from '../tarot-egypt/commerce';
import { MAX_WORKSPACE_BYTES, SESSION_SECONDS, type SandboxSnapshot, type SandboxWorkspace } from './model';

const MAX_SESSIONS = 500;
const MAX_WORKSPACES = 1_500;
const MAX_CHANGES_PER_MINUTE = 60;
const tokenPattern = /^[a-f0-9]{64}$/;

let db: DatabaseSync | undefined;

function database() {
  if (db) return db;
  const livePath = resolve(process.env.SQLITE_DB_PATH || join(process.cwd(), 'data', 'mavvix-demo.sqlite'));
  const path = resolve(process.env.MAVVIX_SANDBOX_DB_PATH || join(dirname(livePath), 'mavvix-sandbox.sqlite'));
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  function canonical(file: string): string {
    if (existsSync(file)) return realpathSync(file);
    return join(canonical(dirname(file)), basename(file));
  }
  const live = canonical(livePath);
  const sandbox = canonical(path);
  const liveStat = existsSync(live) ? statSync(live, { bigint: true }) : null;
  const sandboxStat = existsSync(sandbox) ? statSync(sandbox, { bigint: true }) : null;
  if (live.toLowerCase() === sandbox.toLowerCase() ||
    (liveStat && sandboxStat && liveStat.dev === sandboxStat.dev && liveStat.ino === sandboxStat.ino)) {
    throw new Error('Sandbox requires a separate SQLite file');
  }

  db = new DatabaseSync(path);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS sandbox_sessions (
      token_hash TEXT PRIMARY KEY,
      expires_at INTEGER NOT NULL,
      change_window INTEGER NOT NULL DEFAULT 0,
      changes INTEGER NOT NULL DEFAULT 0
    );
    CREATE INDEX IF NOT EXISTS sandbox_sessions_expiry ON sandbox_sessions(expires_at);
    CREATE TABLE IF NOT EXISTS sandbox_workspaces (
      token_hash TEXT NOT NULL REFERENCES sandbox_sessions(token_hash) ON DELETE CASCADE,
      slug TEXT NOT NULL,
      revision INTEGER NOT NULL DEFAULT 0,
      document TEXT NOT NULL CHECK(length(CAST(document AS BLOB)) <= ${MAX_WORKSPACE_BYTES}),
      PRIMARY KEY (token_hash, slug)
    );
  `);
  return db;
}

function tokenHash(token: string | undefined) {
  return token && tokenPattern.test(token) ? createHash('sha256').update(token).digest('hex') : null;
}

function snapshot(row: Record<string, unknown>): SandboxSnapshot {
  return { revision: Number(row.revision), workspace: JSON.parse(String(row.document)) };
}

export function readSandbox(token: string | undefined, slug: string) {
  const hash = tokenHash(token);
  if (!hash) return null;
  const row = database().prepare(`
    SELECT w.revision, w.document FROM sandbox_workspaces w
    JOIN sandbox_sessions s USING(token_hash)
    WHERE w.token_hash = ? AND w.slug = ? AND s.expires_at > ?
  `).get(hash, slug, Date.now());
  return row ? snapshot(row) : null;
}

function transaction<T>(work: (connection: DatabaseSync, now: number) => T): T {
  const connection = database();
  connection.exec('BEGIN IMMEDIATE');
  try {
    const result = work(connection, Date.now());
    connection.exec('COMMIT');
    return result;
  } catch (error) {
    connection.exec('ROLLBACK');
    throw error;
  }
}

export function openSandbox(token: string | undefined, slug: string, defaults: SandboxWorkspace) {
  return transaction((connection, now) => {
    connection.prepare('DELETE FROM sandbox_sessions WHERE expires_at <= ?').run(now);
    const hash = tokenHash(token);
    const session = hash ? connection.prepare('SELECT token_hash FROM sandbox_sessions WHERE token_hash = ?').get(hash) : undefined;

    if (session && hash) {
      const existing = connection.prepare('SELECT revision, document FROM sandbox_workspaces WHERE token_hash = ? AND slug = ?').get(hash, slug);
      if (existing) return { snapshot: snapshot(existing) };
    }

    const workspaceCount = connection.prepare('SELECT count(*) AS total FROM sandbox_workspaces').get()?.total;
    if (Number(workspaceCount) >= MAX_WORKSPACES) return { error: 'capacity' } as const;

    let newToken: string | undefined;
    let sessionHash = session ? hash : null;
    if (!sessionHash) {
      const sessionCount = connection.prepare('SELECT count(*) AS total FROM sandbox_sessions').get()?.total;
      if (Number(sessionCount) >= MAX_SESSIONS) return { error: 'capacity' } as const;
      newToken = randomBytes(32).toString('hex');
      sessionHash = createHash('sha256').update(newToken).digest('hex');
      connection.prepare('INSERT INTO sandbox_sessions (token_hash, expires_at) VALUES (?, ?)')
        .run(sessionHash, now + SESSION_SECONDS * 1000);
    }

    connection.prepare('INSERT INTO sandbox_workspaces (token_hash, slug, document) VALUES (?, ?, ?)')
      .run(sessionHash, slug, JSON.stringify(defaults));
    return { snapshot: { workspace: defaults, revision: 0 }, newToken };
  });
}

export function writeSandbox(token: string | undefined, slug: string, revision: number, workspace: SandboxWorkspace) {
  const hash = tokenHash(token);
  if (!hash) return { error: 'expired' } as const;
  const document = JSON.stringify(workspace);
  if (Buffer.byteLength(document) > MAX_WORKSPACE_BYTES) return { error: 'tooLarge' } as const;

  return transaction((connection, now) => {
    const session = connection.prepare(`
      SELECT s.change_window, s.changes, w.revision FROM sandbox_sessions s
      JOIN sandbox_workspaces w USING(token_hash)
      WHERE s.token_hash = ? AND w.slug = ? AND s.expires_at > ?
    `).get(hash, slug, now);
    if (!session) return { error: 'expired' } as const;
    const currentWindow = Math.floor(now / 60_000);
    const changes = session.change_window === currentWindow ? Number(session.changes) : 0;
    if (changes >= MAX_CHANGES_PER_MINUTE) return { error: 'rateLimit' } as const;
    connection.prepare('UPDATE sandbox_sessions SET change_window = ?, changes = ? WHERE token_hash = ?')
      .run(currentWindow, changes + 1, hash);
    if (session.revision !== revision) return { error: 'conflict' } as const;
    connection.prepare('UPDATE sandbox_workspaces SET document = ?, revision = revision + 1 WHERE token_hash = ? AND slug = ?')
      .run(document, hash, slug);
    return { snapshot: { workspace, revision: revision + 1 } };
  });
}

/** Private, expiring Tarot commerce state. Same SQLite connection and session FK as the studio. */
function tarotTable(connection:DatabaseSync){
 connection.exec(`CREATE TABLE IF NOT EXISTS sandbox_tarot_commerce (
 token_hash TEXT PRIMARY KEY REFERENCES sandbox_sessions(token_hash) ON DELETE CASCADE,
 document TEXT NOT NULL CHECK(length(CAST(document AS BLOB)) <= 262144)
 )`);
}
export function readTarotCommerce(token:string|undefined):Commerce {
 const hash=tokenHash(token);if(!hash)return tarotCommerceDefaults;
 const connection=database();tarotTable(connection);
 const row=connection.prepare(`SELECT c.document FROM sandbox_tarot_commerce c JOIN sandbox_sessions s USING(token_hash)
 JOIN sandbox_workspaces w ON w.token_hash=s.token_hash AND w.slug='tarot-egypt'
 WHERE c.token_hash=? AND s.expires_at>?`).get(hash,Date.now());
 return row?JSON.parse(String(row.document)) as Commerce:tarotCommerceDefaults;
}
export function mutateTarotCommerce(token:string|undefined,action:Action){
 const hash=tokenHash(token);if(!hash)return {error:'expired'} as const;
 return transaction((connection,now)=>{
  tarotTable(connection);
  const workspace=connection.prepare(`SELECT w.document FROM sandbox_workspaces w JOIN sandbox_sessions s USING(token_hash)
  WHERE w.slug='tarot-egypt' AND w.token_hash=? AND s.expires_at>?`).get(hash,now);
  if(!workspace)return {error:'expired'} as const;
  const row=connection.prepare('SELECT document FROM sandbox_tarot_commerce WHERE token_hash=?').get(hash);
  const state=row?JSON.parse(String(row.document)) as Commerce:tarotCommerceDefaults;
  const sessions=(JSON.parse(String(workspace.document)) as SandboxWorkspace).catalog;
  const result=evolve(state,action,sessions,new Date(now));
  if('error' in result)return result;
  const document=JSON.stringify(result.state);if(Buffer.byteLength(document)>262144)return {error:'capacity'} as const;
  connection.prepare('INSERT INTO sandbox_tarot_commerce(token_hash,document) VALUES(?,?) ON CONFLICT(token_hash) DO UPDATE SET document=excluded.document').run(hash,document);
  return result;
 });
}

/** Each product photo is a bounded, expiring asset; never serialize image bytes in the commerce state. */
function tarotMediaTable(connection:DatabaseSync){
 connection.exec(`CREATE TABLE IF NOT EXISTS sandbox_tarot_media (
 token_hash TEXT NOT NULL REFERENCES sandbox_sessions(token_hash) ON DELETE CASCADE,
 sku TEXT NOT NULL, image BLOB NOT NULL CHECK(length(image)<=150000),
 revision TEXT NOT NULL, PRIMARY KEY(token_hash,sku))`);
}
function tarotSession(connection:DatabaseSync,hash:string,now:number){
 return connection.prepare(`SELECT 1 FROM sandbox_sessions s JOIN sandbox_workspaces w USING(token_hash)
 WHERE s.token_hash=? AND w.slug='tarot-egypt' AND s.expires_at>?`).get(hash,now);
}
export function readTarotMediaKeys(token:string|undefined):Record<string,string>{
 const hash=tokenHash(token);if(!hash)return {};
 const connection=database();tarotMediaTable(connection);
 if(!tarotSession(connection,hash,Date.now()))return {};
 return Object.fromEntries(connection.prepare('SELECT sku,revision FROM sandbox_tarot_media WHERE token_hash=?').all(hash).map(row=>[String(row.sku),String(row.revision)]));
}
export function readTarotMedia(token:string|undefined,sku:string){
 const hash=tokenHash(token);if(!hash)return null;
 const connection=database();tarotMediaTable(connection);
 if(!tarotSession(connection,hash,Date.now()))return null;
 const row=connection.prepare('SELECT image FROM sandbox_tarot_media WHERE token_hash=? AND sku=?').get(hash,sku);
 return row?.image instanceof Uint8Array?row.image:null;
}
export function writeTarotMedia(token:string|undefined,sku:string,image:Uint8Array|null){
 const hash=tokenHash(token);if(!hash)return {error:'expired'} as const;
 return transaction((connection,now)=>{
  tarotMediaTable(connection);
  if(!tarotSession(connection,hash,now))return {error:'expired'} as const;
  if(image){
   if(image.byteLength>150000)return {error:'tooLarge'} as const;
   const total=Number(connection.prepare('SELECT coalesce(sum(length(image)),0) total FROM sandbox_tarot_media').get()?.total??0);
   const prior=Number(connection.prepare('SELECT length(image) bytes FROM sandbox_tarot_media WHERE token_hash=? AND sku=?').get(hash,sku)?.bytes??0);
   if(total-prior+image.byteLength>100*1024*1024)return {error:'capacity'} as const;
   const revision=createHash('sha256').update(image).digest('hex').slice(0,16);
   connection.prepare('INSERT INTO sandbox_tarot_media(token_hash,sku,image,revision) VALUES(?,?,?,?) ON CONFLICT(token_hash,sku) DO UPDATE SET image=excluded.image,revision=excluded.revision').run(hash,sku,image,revision);
   return {revision};
  }
  connection.prepare('DELETE FROM sandbox_tarot_media WHERE token_hash=? AND sku=?').run(hash,sku);return {revision:null};
 });
}
