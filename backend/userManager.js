import bcrypt from 'bcrypt';
import dbPromise from './db.js';
import { generateToken } from '../../shared_libs/auth_service/index.js';

const SALT_ROUNDS = 10;

export async function createUser(email, name, password) {
  const db = await dbPromise;

  // Hash the password
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  const token = generateToken();

  try {
    await db.run(
      'INSERT INTO users (email, name, token, password_hash) VALUES (?, ?, ?, ?)',
      [email, name, token, passwordHash]
    );

    const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);
    return user;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
}
export async function loginUser(email, password) {
  const db = await dbPromise;

  const user = await db.get('SELECT * FROM users WHERE email = ?', [email]);

  if (!user) return null;

  const passwordMatch = await bcrypt.compare(password, user.password_hash);

  if (!passwordMatch) return null;

  // Rotate token on login
  const newToken = generateToken();
  await db.run('UPDATE users SET token = ? WHERE user_id = ?', [newToken, user.user_id]);

  return {
    ...user,
    token: newToken
  };
}
export async function getUserByToken(token) {
  const db = await dbPromise;
  const user = await db.get('SELECT * FROM users WHERE token = ?', [token]);
  return user;
}

