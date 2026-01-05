import dotenv from 'dotenv';
dotenv.config();

import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import dbPromise from '../db.js';
import multer from 'multer';
// Get tasks controller
export const getTasks = async (req, res) => {
    try {
      const db = await dbPromise;
      const tasks = await db.all(
        'SELECT * FROM tasks WHERE user_id = ? ORDER BY createdAt DESC',
        req.user.user_id
      );

      const formattedTasks = tasks.map(task => ({
        ...task,
        attachments: JSON.parse(task.attachments || '[]'),
        updates: JSON.parse(task.updates || '[]')
      }));
  
      res.status(200).json(formattedTasks);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Failed to fetch tasks', error: error.message });
    }
  };
  
// Ensure directory exists
const ensureDirectoryExistence = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const baseUploadDir = process.env.UPLOADS_DIR || 'uploads';
    
    const userId = req.user?.user_id || 'user-default';

    const uploadPath = path.join(baseUploadDir, String(userId));

    ensureDirectoryExistence(uploadPath);
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    cb(null, file.originalname);
  }
});

export const upload = multer({ storage: storage }).array('attachments', 10); // Allow multiple files

const hashFile = (filePath) => {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    stream.on('data', (data) => hash.update(data));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
};

// Create task controller
export const createTask = async (req, res) => {
  try {
    const { title, description, dueDate, priorityFlag } = req.body;

    // Get database connection
    const db = await dbPromise;

    // Process uploaded files
    const attachments = [];
    for (const file of req.files) {
      const hash = await hashFile(file.path);

      // Rename file to use hash + original extension
      const ext = path.extname(file.originalname);
      const newFileName = `${hash}${ext}`;
      const newFilePath = path.join(path.dirname(file.path), newFileName);

      fs.renameSync(file.path, newFilePath);

      attachments.push({
        filename: file.originalname,
        path: newFilePath,
        hash: hash
      });
    }

    // Prepare initial updates log
    const updates = [
      {
        timestamp: new Date().toISOString(),
        message: 'Task created'
      }
    ];

    // Insert task into database
    await db.run(
      `
      INSERT INTO tasks (
        title,
        description,
        dueDate,
        priorityFlag,
        status,
        attachments,
        updates,
        createdAt,
        updatedAt,
        user_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'), ?)
    `,
      title,
      description,
      dueDate,
      priorityFlag || 0,
      'Not started',
      JSON.stringify(attachments),
      JSON.stringify(updates),
      req.user.user_id
    );

    res.status(201).json({ message: 'Task created successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to create task', error: error.message });
  }
};

export const updateTask = async (req, res) => {
  const { id } = req.params;
  const db = await dbPromise;

  try {
    // Get the current task
    const existingTask = await db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Merge with incoming updates
    const updatedTask = {
      ...existingTask,
      ...req.body,
    };
    
    if (Array.isArray(updatedTask.attachments)) {
      updatedTask.attachments = JSON.stringify(updatedTask.attachments);
    }

    await db.run(
      `UPDATE tasks SET
        title = ?,
        description = ?,
        dueDate = ?,
        priorityFlag = ?,
        status = ?,
        attachments = ?,
        updatedAt = datetime('now')
      WHERE id = ?`,
      [
        updatedTask.title,
        updatedTask.description,
        updatedTask.dueDate,
        updatedTask.priorityFlag,
        updatedTask.status,
        updatedTask.attachments, 
        id,
      ]
    );

    res.json({ message: 'Task updated' });
  } catch (error) {
    console.error('Error updating task:', error);
    res.status(500).json({ error: 'Failed to update task' });
  }
};


export const deleteTask = async (req, res) => {
  const { id } = req.params;

  try {
    const db = await dbPromise;
    await db.run('DELETE FROM tasks WHERE id = ?', [id]);
    res.status(200).json({ message: 'Task deleted' });
  } catch (error) {
    console.error('Error deleting task:', error);
    res.status(500).json({ error: 'Failed to delete task' });
  }
};
export const getTaskById = async (req, res) => {
  const { id } = req.params;
  const db = await dbPromise;

  try {
    const task = await db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (typeof task.attachments === 'string') {
      try {
        task.attachments = JSON.parse(task.attachments);
      } catch {
        task.attachments = [];
      }
    }
    res.json(task);
  } catch (error) {
    console.error('Error fetching task:', error);
    res.status(500).json({ error: 'Failed to fetch task' });
  }
};
export const uploadTaskAttachments = async (req, res) => {
  const { id } = req.params;
  const db = await dbPromise;

  try {
    const task = await db.get('SELECT * FROM tasks WHERE id = ?', [id]);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    let currentAttachments = [];
    try {
      currentAttachments = JSON.parse(task.attachments || '[]');
    } catch {
      currentAttachments = [];
    }

    const newAttachments = [];

    for (const file of req.files) {
      const hash = await hashFile(file.path);
      const ext = path.extname(file.originalname);
      const newFileName = `${hash}${ext}`;
      const newFilePath = path.join(path.dirname(file.path), newFileName);

      fs.renameSync(file.path, newFilePath);

      newAttachments.push({
        filename: file.originalname,
        path: newFilePath,
        hash
      });
    }

    const updatedAttachments = [...currentAttachments, ...newAttachments];

    await db.run(
      `UPDATE tasks SET attachments = ?, updatedAt = datetime('now') WHERE id = ?`,
      [JSON.stringify(updatedAttachments), id]
    );

    res.status(200).json({ uploaded: newAttachments });
  } catch (error) {
    console.error('Error uploading attachments:', error);
    res.status(500).json({ error: 'Failed to upload attachments' });
  }
};
