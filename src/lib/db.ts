import Database from 'better-sqlite3';
import path from 'path';

// Connect to SQLite database
const db = new Database(path.join('/tmp', 'stories.db'));

// Create tables if they don't exist
function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS story (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      cover_image TEXT,
      base_prompt TEXT,
      published BOOLEAN DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS story_page (
      id TEXT PRIMARY KEY,
      story_id TEXT NOT NULL,
      page_number INTEGER NOT NULL,
      image TEXT,
      text_content TEXT,
      voice_name TEXT DEFAULT 'Zephyr',
      model_src TEXT,
      ios_src TEXT,
      ambient_theme TEXT,
      is_finale BOOLEAN DEFAULT 0,
      FOREIGN KEY (story_id) REFERENCES story (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS media (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      type TEXT NOT NULL,
      url TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS story_page_choice (
      id TEXT PRIMARY KEY,
      page_id TEXT NOT NULL,
      label TEXT NOT NULL,
      next_page_id TEXT NOT NULL,
      FOREIGN KEY (page_id) REFERENCES story_page (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS page_quiz (
      id TEXT PRIMARY KEY,
      page_id TEXT NOT NULL,
      question TEXT NOT NULL,
      correct_answer TEXT NOT NULL,
      options TEXT,
      FOREIGN KEY (page_id) REFERENCES story_page (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS page_curiosity (
      id TEXT PRIMARY KEY,
      page_id TEXT NOT NULL,
      content TEXT NOT NULL,
      FOREIGN KEY (page_id) REFERENCES story_page (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS story_reward (
      id TEXT PRIMARY KEY,
      story_id TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT,
      icon TEXT,
      FOREIGN KEY (story_id) REFERENCES story (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS story_mission (
      id TEXT PRIMARY KEY,
      story_id TEXT NOT NULL,
      description TEXT NOT NULL,
      reward_id TEXT,
      FOREIGN KEY (story_id) REFERENCES story (id) ON DELETE CASCADE,
      FOREIGN KEY (reward_id) REFERENCES story_reward (id)
    );

    CREATE TABLE IF NOT EXISTS story_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      cover_image_url TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS story_category_items (
      id TEXT PRIMARY KEY,
      category_id TEXT NOT NULL,
      story_id TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (category_id) REFERENCES story_categories (id) ON DELETE CASCADE,
      FOREIGN KEY (story_id) REFERENCES story (id) ON DELETE CASCADE,
      UNIQUE(category_id, story_id)
    );

    CREATE TABLE IF NOT EXISTS commercial_products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      product_type TEXT NOT NULL,
      story_id TEXT,
      category_id TEXT,
      price_cents INTEGER,
      currency TEXT DEFAULT 'BRL',
      status TEXT DEFAULT 'draft',
      is_public BOOLEAN DEFAULT false,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (story_id) REFERENCES story (id) ON DELETE SET NULL,
      FOREIGN KEY (category_id) REFERENCES story_categories (id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS external_product_mappings (
      id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      external_product_id TEXT NOT NULL,
      external_offer_id TEXT,
      external_product_name TEXT,
      commercial_product_id TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (commercial_product_id) REFERENCES commercial_products (id) ON DELETE CASCADE,
      UNIQUE(provider, external_product_id, external_offer_id)
    );

    CREATE TABLE IF NOT EXISTS user_entitlements (
      id TEXT PRIMARY KEY,
      adult_user_id TEXT NOT NULL,
      commercial_product_id TEXT,
      story_id TEXT,
      category_id TEXT,
      entitlement_type TEXT NOT NULL,
      status TEXT DEFAULT 'active',
      starts_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      expires_at DATETIME,
      source_provider TEXT,
      source_transaction_id TEXT,
      source_order_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (commercial_product_id) REFERENCES commercial_products (id) ON DELETE SET NULL,
      FOREIGN KEY (story_id) REFERENCES story (id) ON DELETE CASCADE,
      FOREIGN KEY (category_id) REFERENCES story_categories (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS purchase_events (
      id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      event_type TEXT,
      external_transaction_id TEXT,
      buyer_email TEXT,
      processing_status TEXT DEFAULT 'received',
      raw_payload TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS child_profiles (
      id TEXT PRIMARY KEY,
      adult_user_id TEXT NOT NULL,
      nickname TEXT NOT NULL,
      avatar TEXT,
      age_range TEXT,
      status TEXT DEFAULT 'active',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  try { db.exec('ALTER TABLE story_page ADD COLUMN voice_name TEXT DEFAULT "Zephyr";'); } catch(e) {}
  try { db.exec('ALTER TABLE story ADD COLUMN base_prompt TEXT;'); } catch(e) {}
  try { db.exec('ALTER TABLE story ADD COLUMN published BOOLEAN DEFAULT 0;'); } catch(e) {}
  try { db.exec('ALTER TABLE story ADD COLUMN is_paid BOOLEAN DEFAULT 0;'); } catch(e) {}
  // Ensure existing stories are not paid for now as a fallback
  db.prepare('UPDATE story SET is_paid = 0').run();
}

initDb();

export default db;
