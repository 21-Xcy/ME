-- 添加访客用户表
CREATE TABLE IF NOT EXISTS visitor_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT DEFAULT '',
  job_position TEXT DEFAULT '',
  contact TEXT DEFAULT '',
  session_token TEXT UNIQUE NOT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_visitor_users_token ON visitor_users(session_token);

-- 添加访客留言表
CREATE TABLE IF NOT EXISTS visitor_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  visitor_id INTEGER NOT NULL,
  username TEXT DEFAULT '',
  message TEXT NOT NULL,
  admin_reply TEXT DEFAULT '',
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_visitor_messages_visitor ON visitor_messages(visitor_id);
