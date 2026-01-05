import { getUserByToken } from './userManager.js';

export async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Token missing' });
  }

  try {
    const user = await getUserByToken(token);

    if (!user) {
      return res.status(403).json({ error: 'Invalid token' });
    }

    req.user = {
      ...user,
      id: user.user_id  
    };
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
