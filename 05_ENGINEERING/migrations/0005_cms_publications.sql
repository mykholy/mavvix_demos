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

CREATE TABLE IF NOT EXISTS cms_publications (
  page_id TEXT NOT NULL REFERENCES custom_cms_pages(id) ON DELETE CASCADE,
  revision INTEGER NOT NULL,
  payload TEXT NOT NULL CHECK(json_valid(payload)),
  published_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY(page_id, revision)
);

CREATE VIEW IF NOT EXISTS cms_page_documents AS
SELECT p.id, p.site_slug, p.route_key, p.revision, p.status,
  json_object(
    'page', json_object(
'id',p.id,'site_id',p.site_slug,'site_slug',p.site_slug,
'route_key',p.route_key,'is_custom',json('true'),'layout_variant',p.layout_variant,
'status','published','sort_order',p.sort_order,'revision',p.revision,
'updated_at',p.updated_at,'title_ar',p.title_ar,'title_en',p.title_en,
'seo_title_ar',coalesce(p.seo_title_ar,''),'seo_title_en',coalesce(p.seo_title_en,''),
'seo_desc_ar',coalesce(p.seo_desc_ar,''),'seo_desc_en',coalesce(p.seo_desc_en,'')
    ),
    'sections', json(coalesce((
SELECT json_group_array(json_object(
  'id',s.id,'page_id',s.page_id,'section_type',s.section_type,
  'section_variant',s.section_variant,'settings',json(
    CASE WHEN json_valid(s.settings_json) THEN s.settings_json ELSE '{}' END
  ),'sort_order',s.sort_order,'active',s.active
))
FROM (SELECT * FROM custom_cms_sections WHERE page_id=p.id ORDER BY sort_order,id) s
    ),'[]'))
  ) AS payload
FROM custom_cms_pages p
WHERE substr(p.route_key,1,3)='/p/';

INSERT INTO cms_publications(page_id,revision,payload)
SELECT id,revision,payload FROM cms_page_documents WHERE status='published'
ON CONFLICT(page_id,revision) DO NOTHING;
