import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

// Open SQLite database
const dbPromise = open({
  filename: './db.sqlite',
  driver: sqlite3.Database
});

// Initialize table if it doesn't exist
(async () => {
  const db = await dbPromise;
  await db.exec(`
    CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      description TEXT,
      dueDate TEXT,
      priorityFlag INTEGER,
      createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
      updatedAt TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);
})();

export const getAllTasks = async () => {
  const db = await dbPromise;
  return db.all('SELECT * FROM tasks ORDER BY dueDate ASC');
};

export const createNewTask = async (title, description, dueDate, priorityFlag) => {
  const db = await dbPromise;
  const result = await db.run(
    `INSERT INTO tasks (title, description, dueDate, priorityFlag) VALUES (?, ?, ?, ?)`,
    [title, description, dueDate, priorityFlag ? 1 : 0]
  );
  return { id: result.lastID, title, description, dueDate, priorityFlag };
};

export const updateExistingTask = async (id, title, description, dueDate, priorityFlag) => {
  const db = await dbPromise;
  await db.run(
    `UPDATE tasks SET title = ?, description = ?, dueDate = ?, priorityFlag = ?, updatedAt = CURRENT_TIMESTAMP WHERE id = ?`,
    [title, description, dueDate, priorityFlag ? 1 : 0, id]
  );
  return { id, title, description, dueDate, priorityFlag };
};

export const deleteExistingTask = async (id) => {
  const db = await dbPromise;
  await db.run(`DELETE FROM tasks WHERE id = ?`, id);
};
