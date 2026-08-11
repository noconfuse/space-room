import Database from 'better-sqlite3';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// 数据目录可通过 DATA_DIR 覆盖（docker 部署时挂载持久卷）；默认 server/data
const dataDir = process.env.DATA_DIR || path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new Database(path.join(dataDir, 'spaceroam.db'));
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    is_admin INTEGER NOT NULL DEFAULT 0,
    reset_token TEXT,
    reset_expires TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS workspaces (
    id TEXT PRIMARY KEY,
    owner_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    desc TEXT NOT NULL DEFAULT '',
    data TEXT NOT NULL DEFAULT '{}',
    is_featured INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS published (
    workspace_id TEXT PRIMARY KEY REFERENCES workspaces(id) ON DELETE CASCADE,
    slug TEXT NOT NULL UNIQUE,
    version INTEGER NOT NULL DEFAULT 1,
    data TEXT NOT NULL,
    published_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

// 旧库升级：补 is_admin / is_featured 列（CREATE TABLE IF NOT EXISTS 不会改已存在表）
const userCols = db.prepare(`PRAGMA table_info(users)`).all().map((c) => c.name);
if (!userCols.includes('is_admin')) db.exec(`ALTER TABLE users ADD COLUMN is_admin INTEGER NOT NULL DEFAULT 0`);
if (!userCols.includes('reset_token')) db.exec(`ALTER TABLE users ADD COLUMN reset_token TEXT`);
if (!userCols.includes('reset_expires')) db.exec(`ALTER TABLE users ADD COLUMN reset_expires TEXT`);
const wsCols = db.prepare(`PRAGMA table_info(workspaces)`).all().map((c) => c.name);
if (!wsCols.includes('is_featured')) db.exec(`ALTER TABLE workspaces ADD COLUMN is_featured INTEGER NOT NULL DEFAULT 0`);

// 管理员由环境变量 ADMIN_USERNAME 指定（逗号分隔多个）；启动时同步标记，幂等
const adminNames = (process.env.ADMIN_USERNAME || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);
adminNames.forEach((name) => {
  db.prepare('UPDATE users SET is_admin = 1 WHERE username = ?').run(name);
});

export default db;
