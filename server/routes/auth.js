import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { signToken, authRequired } from '../middleware/auth.js';

const router = Router();

/**
 * POST /api/auth/register
 * { username, password } -> { token, user }
 */
router.post('/register', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: '用户名和密码不能为空' });
  }
  if (String(username).trim().length < 2) {
    return res.status(400).json({ message: '用户名至少 2 个字符' });
  }
  if (String(password).length < 6) {
    return res.status(400).json({ message: '密码至少 6 位' });
  }
  const name = String(username).trim();
  const exists = db.prepare('SELECT id FROM users WHERE username = ?').get(name);
  if (exists) {
    return res.status(409).json({ message: '用户名已被占用' });
  }
  const hash = bcrypt.hashSync(String(password), 10);
  const info = db
    .prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
    .run(name, hash);
  // 若注册用户名命中管理员环境变量配置，立即授予管理员
  const isAdmin = (process.env.ADMIN_USERNAME || '')
    .split(',')
    .map((s) => s.trim())
    .includes(name);
  if (isAdmin) db.prepare('UPDATE users SET is_admin = 1 WHERE id = ?').run(info.lastInsertRowid);
  const user = {
    id: info.lastInsertRowid,
    username: name,
    isAdmin: isAdmin ? 1 : 0,
    createdAt: new Date().toISOString()
  };
  res.json({ token: signToken(user), user });
});

/**
 * POST /api/auth/login
 * { username, password } -> { token, user }
 */
router.post('/login', (req, res) => {
  const { username, password } = req.body || {};
  const name = String(username || '').trim();
  const row = db
    .prepare('SELECT * FROM users WHERE username = ?')
    .get(name);
  if (!row || !bcrypt.compareSync(String(password || ''), row.password_hash)) {
    return res.status(401).json({ message: '用户名或密码错误' });
  }
  const user = {
    id: row.id,
    username: row.username,
    isAdmin: row.is_admin,
    createdAt: row.created_at
  };
  res.json({ token: signToken(user), user });
});

/**
 * GET /api/auth/me
 * Authorization: Bearer <token> -> { user }
 */
router.get('/me', authRequired, (req, res) => {
  res.json({ user: req.user });
});

export default router;
