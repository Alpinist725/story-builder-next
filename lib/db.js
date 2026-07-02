const { Pool } = require('pg');

// Database connection
let pool = null;

// Only initialize pool if DATABASE_URL is provided
if (process.env.DATABASE_URL) {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false
  });
}

// Initialize database table
async function initDatabase() {
  if (!pool) return;

  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS stories (
        id SERIAL PRIMARY KEY,
        user_id VARCHAR(255) NOT NULL,
        story TEXT NOT NULL,
        character_name VARCHAR(255) NOT NULL,
        age_group VARCHAR(50),
        theme VARCHAR(100),
        setting VARCHAR(255),
        character_trait VARCHAR(100),
        story_length VARCHAR(50),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_stories_user_id ON stories(user_id)
    `);
  } catch (error) {
    console.error('Database initialization error:', error.message);
  }
}

// Save a story
async function saveStory(story, metadata, userId) {
  if (!pool) {
    return { id: Date.now(), created_at: new Date().toISOString() };
  }

  const { character_name, age_group, theme, setting, character_trait, story_length } = metadata;

  const result = await pool.query(
    `INSERT INTO stories (user_id, story, character_name, age_group, theme, setting, character_trait, story_length)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id, created_at`,
    [userId, story, character_name, age_group, theme, setting, character_trait, story_length]
  );

  return result.rows[0];
}

// Get all stories for a user
async function getStories(userId) {
  if (!pool) {
    return [];
  }

  const result = await pool.query(
    'SELECT * FROM stories WHERE user_id = $1 ORDER BY created_at DESC',
    [userId]
  );
  return result.rows;
}

// Delete all stories for a user
async function deleteAllStories(userId) {
  if (!pool) {
    return;
  }

  await pool.query('DELETE FROM stories WHERE user_id = $1', [userId]);
}

// Run init on first load (non-blocking)
initDatabase().catch(console.error);

module.exports = { saveStory, getStories, deleteAllStories };
