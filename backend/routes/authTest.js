import express from 'express';
import { createUser } from '../userManager.js'; 
import { loginUser } from '../userManager.js';
import dbPromise from '../db.js'; 

const router = express.Router();

router.post('/register', async (req, res) => {
  console.log('🛬 /auth/register hit with body:', req.body);

  const { email, name, password } = req.body;

  if (!email || !name || !password) {
    return res.status(400).json({ error: 'Email, name, and password are required' });
  }

  try {
    const user = await createUser(email, name, password);
    res.json({
      user_id: user.user_id,
      email: user.email,
      name: user.name,
      token: user.token
    });
  } catch (error) {
    console.error('User creation error:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const user = await loginUser(email, password);

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    res.json({
      user_id: user.user_id,
      email: user.email,
      name: user.name,
      token: user.token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.get('/users', async (req, res) => {
  const db = await dbPromise;
  const users = await db.all('SELECT * FROM users');
  res.json(users);
});

export default router;
