import pg from 'pg';
import 'dotenv/config';

const { Pool } = pg;

export const pool = new Pool(
  process.env.DATABASE_URL
    ? {
        connectionString: process.env.DATABASE_URL,
        ssl: { rejectUnauthorized: false },
      }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT) || 5432,
        database: process.env.DB_NAME || 'file_upload_db',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD,
      }
);

export async function initDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS folders (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(name, user_id)
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS file_metadata (
      id UUID PRIMARY KEY,
      original_name TEXT NOT NULL,
      stored_name TEXT NOT NULL UNIQUE,
      file_type TEXT NOT NULL,
      size BIGINT NOT NULL,
      upload_time TIMESTAMPTZ NOT NULL,
      file_path TEXT NOT NULL,
      checksum TEXT,
      folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  await pool.query(`CREATE INDEX IF NOT EXISTS idx_upload_time ON file_metadata(upload_time DESC);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_original_name ON file_metadata(original_name);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_folder_id ON file_metadata(folder_id);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_file_user_id ON file_metadata(user_id);`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_folder_user_id ON folders(user_id);`);

  console.log('✓ PostgreSQL connected and tables ready');
}
