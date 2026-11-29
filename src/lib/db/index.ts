import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import fs from 'node:fs';

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (!dbInstance) {
    const dbPath = process.env.SQLITE_DB_PATH || path.join(process.cwd(), 'data', 'mavvix-demo.sqlite');
    const dataDir = path.dirname(dbPath);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    dbInstance = new DatabaseSync(dbPath);
    dbInstance.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 5000;');
    initAdminCmsTables(dbInstance);
  }
  return dbInstance;
}

function initAdminCmsTables(db: DatabaseSync): void {
  try {
    db.exec(`
      CREATE TABLE IF NOT EXISTS site_theme_overrides (
        slug TEXT PRIMARY KEY,
        name_ar TEXT,
        name_en TEXT,
        theme_json TEXT NOT NULL DEFAULT '{}',
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS custom_cms_pages (
        id TEXT PRIMARY KEY,
        site_slug TEXT NOT NULL,
        route_key TEXT NOT NULL,
        layout_variant TEXT NOT NULL DEFAULT 'default',
        status TEXT NOT NULL DEFAULT 'published',
        sort_order INTEGER NOT NULL DEFAULT 0,
        revision INTEGER NOT NULL DEFAULT 1,
        title_ar TEXT NOT NULL,
        title_en TEXT NOT NULL,
        seo_title_ar TEXT,
        seo_title_en TEXT,
        seo_desc_ar TEXT,
        seo_desc_en TEXT,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(site_slug, route_key)
      );
      CREATE TABLE IF NOT EXISTS custom_cms_sections (
        id TEXT PRIMARY KEY,
        page_id TEXT NOT NULL,
        section_type TEXT NOT NULL,
        section_variant TEXT NOT NULL DEFAULT 'default',
        settings_json TEXT NOT NULL DEFAULT '{}',
        sort_order INTEGER NOT NULL DEFAULT 0,
        active INTEGER NOT NULL DEFAULT 1,
        updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);
  } catch (err) {
    console.error('Error initializing admin CMS tables:', err);
  }
}

export function query<T = any>(sql: string, params: any[] = []): T[] {
  const db = getDb();
  const stmt = db.prepare(sql);
  return stmt.all(...params).map(row => ({ ...row })) as T[];
}

export function queryOne<T = any>(sql: string, params: any[] = []): T | null {
  const db = getDb();
  const stmt = db.prepare(sql);
  const result = stmt.get(...params);
  return result ? ({ ...result } as T) : null;
}

export function execute(sql: string, params: any[] = []): { changes: number | bigint; lastInsertRowid: number | bigint } {
  const db = getDb();
  const stmt = db.prepare(sql);
  return stmt.run(...params);
}

