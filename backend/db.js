import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';

// Open database
const dbPromise = open({
  filename: path.resolve('./pace.db'),
  driver: sqlite3.Database
});

// Initialize tables if not exists
(async () => {
  const db = await dbPromise;

  // Create tasks table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      dueDate TEXT,
      priorityFlag INTEGER DEFAULT 0,
      status TEXT DEFAULT 'in-progress',
      attachments TEXT,
      updates TEXT,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Add users table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      user_id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE,
      name TEXT,
      token TEXT UNIQUE,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      updated_at TEXT DEFAULT CURRENT_TIMESTAMP
    );
  `);

  console.log('SQLite database initialized');
})();

export default dbPromise;
