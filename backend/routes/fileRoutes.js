import path from 'path';
import fs from 'fs';
import express from 'express';
import { authenticateToken } from '../authMiddleware.js';

const router = express.Router();

router.get('/download/:userId/:filename', authenticateToken, async (req, res) => {
  const { userId, filename } = req.params;

  if (parseInt(userId) !== req.user.id) {
    return res.status(403).json({ error: 'Unauthorized access' });
  }

  const filePath = path.join('uploads', userId, filename);

  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }

  res.sendFile(path.resolve(filePath));
});

router.delete('/delete/:userId/:filename', authenticateToken, async (req, res) => {
    const { userId, filename } = req.params;
    // Make sure the user owns this file
    if (parseInt(userId) !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized access' });
    }
  
    const filePath = path.join('uploads', userId, filename);
  
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }
  
    try {
      fs.unlinkSync(filePath);
      res.json({ message: 'File deleted successfully' });
    } catch (err) {
      console.error('Error deleting file:', err);
      res.status(500).json({ error: 'Failed to delete file' });
    }
  });
  

export default router;
