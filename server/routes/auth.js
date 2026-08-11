import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import db from '../db.js';
import { signToken, authRequired, adminRequired } from '../middleware/auth.js';

const router = Router();

// 重置链接有效期（24 小时）
const RESET_TOKEN_TTL_MS = 24 * 60 * 60 * 1000;

/**
 * 密码强度校验：至少 8 位，且同时包含字母和数字。
 * 通过返回 null，否则返回错误信息（注册 / 重置密码共用）。
 */
function passwordError(password) {
  const p = String(password || '');
  if (p.length < 8) return '密码至少 8 位';
  if (!/[A-Za-z]/.test(p)) return '密码需包含字母';
  if (!/\d/.test(p)) return '密码需包含数字';
  return null;
}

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
  const passwordErr = passwordError(password);
  if (passwordErr) {
    return res.status(400).json({ message: passwordErr });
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

/**
 * GET /api/auth/admin/users?search=xxx
 * 管理员获取用户列表（支持用户名模糊搜索，用于找回密码等管理操作）
 */
router.get('/admin/users', authRequired, adminRequired, (req, res) => {
  const search = String(req.query.search || '').trim();
  const users = search
    ? db
        .prepare(
          `SELECT id, username, is_admin AS isAdmin, created_at AS createdAt
           FROM users WHERE username LIKE ? ORDER BY id`
        )
        .all(`%${search}%`)
    : db
        .prepare(
          `SELECT id, username, is_admin AS isAdmin, created_at AS createdAt
           FROM users ORDER BY id`
        )
        .all();
  res.json({ users });
});

/**
 * POST /api/auth/admin/reset-link
 * 管理员为指定用户生成一次性密码重置链接（链接 24 小时有效，使用后失效）。
 * 不允许为自己生成：管理员需保证至少有一个登录通道。
 */
router.post('/admin/reset-link', authRequired, adminRequired, (req, res) => {
  const username = String((req.body || {}).username || '').trim();
  if (!username) {
    return res.status(400).json({ message: '用户名不能为空' });
  }
  if (username === req.user.username) {
    return res.status(400).json({ message: '不能为自己生成重置链接' });
  }
  const row = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (!row) {
    return res.status(404).json({ message: '用户不存在' });
  }
  const token = randomBytes(32).toString('hex');
  const expiresAt = new Date(Date.now() + RESET_TOKEN_TTL_MS).toISOString();
  db.prepare('UPDATE users SET reset_token = ?, reset_expires = ? WHERE id = ?').run(
    token,
    expiresAt,
    row.id
  );
  const link = `${req.protocol}://${req.get('host')}/#/reset?token=${token}`;
  res.json({ link, expiresAt });
});

/**
 * POST /api/auth/reset-password
 * 用户通过管理员发来的重置链接设置新密码（公开接口，无需登录）。
 * { token, password } -> { reset: true }
 */
router.post('/reset-password', (req, res) => {
  const { token, password } = req.body || {};
  if (!token || !password) {
    return res.status(400).json({ message: '参数不完整' });
  }
  const passwordErr = passwordError(password);
  if (passwordErr) {
    return res.status(400).json({ message: passwordErr });
  }
  const row = db.prepare('SELECT id, reset_expires FROM users WHERE reset_token = ?').get(token);
  if (!row) {
    return res.status(400).json({ message: '重置链接无效或已使用' });
  }
  if (!row.reset_expires || new Date(row.reset_expires).getTime() < Date.now()) {
    return res.status(400).json({ message: '重置链接已过期，请联系管理员重新生成' });
  }
  const hash = bcrypt.hashSync(String(password), 10);
  // 一次性使用：重置后立即清空 token，防止链接被重复使用
  db.prepare(
    'UPDATE users SET password_hash = ?, reset_token = NULL, reset_expires = NULL WHERE id = ?'
  ).run(hash, row.id);
  res.json({ reset: true });
});

export default router;
