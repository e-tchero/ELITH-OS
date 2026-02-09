import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';

// Use Electron's userData path for persistence in production, or local project root for dev
const dbPath = app.isPackaged 
  ? path.join(app.getPath('userData'), 'elith.db')
  : path.join(process.cwd(), 'elith.db');

export const db = new Database(dbPath, { verbose: console.log });

export function initDB() {
  console.log('Initializing database at:', dbPath);
  db.pragma('journal_mode = WAL');

  const schema = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      role TEXT DEFAULT 'power_user' CHECK (role IN ('admin', 'power_user', 'guest')),
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      last_login TEXT,
      is_active INTEGER DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      context TEXT,
      started_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS execution_logs (
      id TEXT PRIMARY KEY,
      user_id TEXT,
      command TEXT NOT NULL,
      status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'running', 'completed', 'failed', 'cancelled')),
      result TEXT,
      started_at TEXT DEFAULT CURRENT_TIMESTAMP,
      completed_at TEXT,
      FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `;

  db.exec(schema);

  // Check if admin user exists, if not create one
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  const admin = stmt.get('admin');

  if (!admin) {
    const insert = db.prepare('INSERT INTO users (id, username, role) VALUES (?, ?, ?)');
    insert.run('user_' + Date.now(), 'admin', 'admin');
    console.log('Admin user created.');
  }
}
