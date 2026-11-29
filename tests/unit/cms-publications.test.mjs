import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import { applyPortfolioMigrations } from '../../scripts/apply-portfolio-migrations.mjs';

test('CMS migration preserves existing published copy and excludes drafts', () => {
  const db = new DatabaseSync(':memory:');
  try {
    db.exec(readFileSync('05_ENGINEERING/sqlite_schema.sql', 'utf8'));
    const migration = readFileSync('05_ENGINEERING/migrations/0005_cms_publications.sql', 'utf8');
    db.exec(migration.split('CREATE TABLE IF NOT EXISTS cms_publications')[0]);
    db.exec(`
      INSERT INTO custom_cms_pages(id,site_slug,route_key,status,title_ar,title_en)
      VALUES ('visible','construction','/p/visible','published','مثال','Existing live page'),
             ('hidden','industrial','/p/hidden','draft','مسودة','Existing draft');
      INSERT INTO custom_cms_sections(id,page_id,section_type,settings_json)
      VALUES ('test-section','visible','hero','{"titleEn":"Published copy"}');
    `);
    assert.ok(applyPortfolioMigrations(db).includes('0005_cms_publications.sql'));
    assert.deepEqual(applyPortfolioMigrations(db), []);
    const rows = db.prepare('SELECT page_id,payload FROM cms_publications').all();
    assert.equal(rows.length, 1);
    assert.equal(rows[0].page_id, 'visible');
    const saved = JSON.parse(rows[0].payload);
    assert.equal(saved.page.title_en, 'Existing live page');
    assert.equal(saved.sections[0].settings.titleEn, 'Published copy');
    assert.equal(db.prepare("SELECT status FROM custom_cms_pages WHERE id='hidden'").get().status, 'draft');
  } finally {
    db.close();
  }
});
