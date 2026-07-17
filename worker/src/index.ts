import { Env, LoginRequestBody, ArticleRequestBody } from './types';
import { createJWT, verifyJWT, hashPassword } from './auth';
import { handleChat } from './routes/chat';

// ── CORS Headers ──
function corsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  };
}

// ── Response Helpers ──
function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() },
  });
}

function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status);
}

// ── Auth Middleware ──
async function authMiddleware(request: Request, env: Env): Promise<Response | Record<string, unknown>> {
  const authHeader = request.headers.get('Authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return errorResponse('Missing or invalid authorization header', 401);
  }
  const token = authHeader.slice(7);
  const payload = await verifyJWT(token, env.JWT_SECRET);
  if (!payload) {
    return errorResponse('Invalid or expired token', 401);
  }
  return payload;
}

// ── URL Helpers ──
function extractId(path: string, prefix: string): string | null {
  const regex = new RegExp(`^${prefix}/(\\d+)$`);
  const match = path.match(regex);
  return match ? match[1] : null;
}

function matchPath(path: string, pattern: string): boolean {
  const regex = new RegExp(`^${pattern.replace(/:\w+/g, '\\d+')}$`);
  return regex.test(path);
}

// ── Route Handlers ──

// GET /api/health
async function handleHealth(): Promise<Response> {
  return jsonResponse({ status: 'ok' });
}

// POST /api/auth/login
async function handleLogin(request: Request, env: Env): Promise<Response> {
  try {
    const body: LoginRequestBody = await request.json();
    if (body.username !== env.ADMIN_USERNAME || body.password !== env.ADMIN_PASSWORD) {
      return errorResponse('Invalid credentials', 401);
    }
    const token = await createJWT({ sub: body.username }, env.JWT_SECRET);
    return jsonResponse({ access_token: token, token_type: 'bearer' });
  } catch {
    return errorResponse('Invalid request body');
  }
}

// GET /api/articles - list published articles
async function handleListArticles(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const category = url.searchParams.get('category');
  let query = 'SELECT id, title, summary, category, tags, created_at FROM articles WHERE is_published = 1';
  const bindings: string[] = [];
  if (category) {
    query += ' AND category = ?';
    bindings.push(category);
  }
  query += ' ORDER BY created_at DESC';
  const stmt = env.DB.prepare(query);
  const result = bindings.length > 0 ? await stmt.bind(...bindings).all() : await stmt.all();
  return jsonResponse(result.results || []);
}

// GET /api/articles/all - list all articles (admin)
async function handleListAllArticles(env: Env): Promise<Response> {
  const result = await env.DB.prepare(
    'SELECT id, title, summary, category, tags, is_published, created_at, updated_at FROM articles ORDER BY created_at DESC'
  ).all();
  return jsonResponse(result.results || []);
}

// GET /api/articles/categories
async function handleListCategories(env: Env): Promise<Response> {
  const result = await env.DB.prepare(
    'SELECT DISTINCT category FROM articles WHERE is_published = 1 ORDER BY category'
  ).all();
  const categories = (result.results || []).map((r: Record<string, unknown>) => r.category);
  return jsonResponse(categories);
}

// GET /api/articles/:id
async function handleGetArticle(id: string, env: Env): Promise<Response> {
  const result = await env.DB.prepare('SELECT * FROM articles WHERE id = ?').bind(id).first();
  if (!result) return errorResponse('Article not found', 404);
  return jsonResponse(result);
}

// POST /api/articles
async function handleCreateArticle(request: Request, env: Env): Promise<Response> {
  try {
    const body: ArticleRequestBody = await request.json();
    if (!body.title) return errorResponse('Title is required');
    const result = await env.DB.prepare(
      'INSERT INTO articles (title, content_md, summary, category, tags, is_published) VALUES (?, ?, ?, ?, ?, ?)'
    )
      .bind(
        body.title,
        body.content_md || '',
        body.summary || '',
        body.category || 'general',
        body.tags || '',
        body.is_published ?? 1
      )
      .run();
    return jsonResponse({ id: result.meta.last_row_id, success: true }, 201);
  } catch (e) {
    return errorResponse('Invalid request body');
  }
}

// PUT /api/articles/:id
async function handleUpdateArticle(id: string, request: Request, env: Env): Promise<Response> {
  try {
    const body: ArticleRequestBody = await request.json();
    const existing = await env.DB.prepare('SELECT id FROM articles WHERE id = ?').bind(id).first();
    if (!existing) return errorResponse('Article not found', 404);
    const fields: string[] = [];
    const values: unknown[] = [];
    if (body.title !== undefined) { fields.push('title = ?'); values.push(body.title); }
    if (body.content_md !== undefined) { fields.push('content_md = ?'); values.push(body.content_md); }
    if (body.summary !== undefined) { fields.push('summary = ?'); values.push(body.summary); }
    if (body.category !== undefined) { fields.push('category = ?'); values.push(body.category); }
    if (body.tags !== undefined) { fields.push('tags = ?'); values.push(body.tags); }
    if (body.is_published !== undefined) { fields.push('is_published = ?'); values.push(body.is_published); }
    if (fields.length === 0) return errorResponse('No fields to update');
    fields.push("updated_at = datetime('now')");
    values.push(id);
    await env.DB.prepare(`UPDATE articles SET ${fields.join(', ')} WHERE id = ?`).bind(...values).run();
    return jsonResponse({ success: true });
  } catch (e) {
    return errorResponse('Invalid request body');
  }
}

// DELETE /api/articles/:id
async function handleDeleteArticle(id: string, env: Env): Promise<Response> {
  const existing = await env.DB.prepare('SELECT id FROM articles WHERE id = ?').bind(id).first();
  if (!existing) return errorResponse('Article not found', 404);
  await env.DB.prepare('DELETE FROM articles WHERE id = ?').bind(id).run();
  return jsonResponse({ success: true });
}

// GET /api/admin/stats
async function handleAdminStats(env: Env): Promise<Response> {
  const totalResult = await env.DB.prepare('SELECT COUNT(*) as count FROM articles').first();
  const publishedResult = await env.DB.prepare('SELECT COUNT(*) as count FROM articles WHERE is_published = 1').first();
  const messagesResult = await env.DB.prepare('SELECT COUNT(*) as count FROM messages').first();
  const unansweredResult = await env.DB.prepare('SELECT COUNT(*) as count FROM messages WHERE is_unanswered = 1').first();
  return jsonResponse({
    total_articles: (totalResult as Record<string, number>)?.count || 0,
    published_articles: (publishedResult as Record<string, number>)?.count || 0,
    total_messages: (messagesResult as Record<string, number>)?.count || 0,
    unanswered_messages: (unansweredResult as Record<string, number>)?.count || 0,
  });
}

// PUT /api/admin/password
async function handleChangePassword(request: Request, env: Env): Promise<Response> {
  try {
    const body = await request.json() as { current_password?: string; new_password?: string };
    if (!body.current_password || !body.new_password) {
      return errorResponse('current_password and new_password are required');
    }
    if (body.current_password !== env.ADMIN_PASSWORD) {
      return errorResponse('Current password is incorrect', 403);
    }
    if (body.new_password.length < 4) {
      return errorResponse('New password must be at least 4 characters');
    }
    // Persist in DB
    const existing = await env.DB.prepare('SELECT id FROM site_settings WHERE key = ?').bind('admin_password').first();
    if (existing) {
      await env.DB.prepare("UPDATE site_settings SET value = ?, updated_at = datetime('now') WHERE key = 'admin_password'").bind(body.new_password).run();
    } else {
      await env.DB.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?)').bind('admin_password', body.new_password).run();
    }
    return jsonResponse({ success: true });
  } catch {
    return errorResponse('Invalid request');
  }
}

// GET /api/chat/logs
async function handleChatLogs(env: Env, url: URL): Promise<Response> {
  const unanswered = url.searchParams.get('unanswered');
  let query = 'SELECT id, session_id, question, answer, is_unanswered, created_at FROM messages';
  const bindings: unknown[] = [];
  if (unanswered === '1') {
    query += ' WHERE is_unanswered = 1';
  }
  query += ' ORDER BY created_at DESC LIMIT 100';
  const stmt = env.DB.prepare(query);
  const result = bindings.length > 0 ? await stmt.bind(...bindings).all() : await stmt.all();
  return jsonResponse(result.results || []);
}

// GET /api/chat/unanswered-count
async function handleUnansweredCount(env: Env): Promise<Response> {
  const result = await env.DB.prepare('SELECT COUNT(*) as count FROM messages WHERE is_unanswered = 1').first();
  return jsonResponse({ count: (result as Record<string, number>)?.count || 0 });
}

// ── Visitor Routes ──

// POST /api/visitor/login
async function handleVisitorLogin(request: Request, env: Env): Promise<Response> {
  try {
    const body: Record<string, string> = await request.json();
    const { username, job_position, contact, session_token } = body;

    if (!username && !job_position) {
      return errorResponse('用户名和招聘岗位至少填一个');
    }

    // If session_token provided, try to update existing
    if (session_token) {
      const existing = await env.DB.prepare('SELECT * FROM visitor_users WHERE session_token = ?').bind(session_token).first() as Record<string, unknown> | null;
      if (existing) {
        const updates: string[] = [];
        const values: string[] = [];
        if (username && username !== existing.username) { updates.push('username = ?'); values.push(username); }
        if (job_position && job_position !== existing.job_position) { updates.push('job_position = ?'); values.push(job_position); }
        if (contact !== undefined) { updates.push('contact = ?'); values.push(contact ?? ''); }
        if (updates.length > 0) {
          values.push(session_token);
          await env.DB.prepare(`UPDATE visitor_users SET ${updates.join(', ')} WHERE session_token = ?`).bind(...values).run();
        }
        const updated = await env.DB.prepare('SELECT * FROM visitor_users WHERE session_token = ?').bind(session_token).first() as Record<string, unknown>;
        return jsonResponse({
          session_token: updated.session_token,
          username: updated.username || null,
          job_position: updated.job_position || null,
          contact: updated.contact || null,
          id: updated.id,
        });
      }
    }

    // Create new
    const newToken = crypto.randomUUID();
    await env.DB.prepare(
      'INSERT INTO visitor_users (username, job_position, contact, session_token) VALUES (?, ?, ?, ?)'
    ).bind(username || '', job_position || '', contact || '', newToken).run();
    const created = await env.DB.prepare('SELECT * FROM visitor_users WHERE session_token = ?').bind(newToken).first() as Record<string, unknown>;
    return jsonResponse({
      session_token: created.session_token,
      username: created.username || null,
      job_position: created.job_position || null,
      contact: created.contact || null,
      id: created.id,
    });
  } catch (e) {
    return errorResponse('Invalid request');
  }
}

// GET /api/visitor/me?session_token=xxx
async function handleVisitorMe(url: URL, env: Env): Promise<Response> {
  const token = url.searchParams.get('session_token');
  if (!token) return errorResponse('session_token is required');
  const visitor = await env.DB.prepare('SELECT * FROM visitor_users WHERE session_token = ?').bind(token).first() as Record<string, unknown> | null;
  if (!visitor) return errorResponse('访客不存在', 404);
  return jsonResponse({
    session_token: visitor.session_token,
    username: visitor.username || null,
    job_position: visitor.job_position || null,
    contact: visitor.contact || null,
    id: visitor.id,
  });
}

// POST /api/visitor/messages
async function handleCreateVisitorMessage(request: Request, env: Env): Promise<Response> {
  try {
    const body: Record<string, string> = await request.json();
    const { message, session_token } = body;
    if (!message || !session_token) return errorResponse('message and session_token are required');

    const visitor = await env.DB.prepare('SELECT * FROM visitor_users WHERE session_token = ?').bind(session_token).first() as Record<string, unknown> | null;
    if (!visitor) return errorResponse('请先登录', 401);

    await env.DB.prepare(
      'INSERT INTO visitor_messages (visitor_id, username, message) VALUES (?, ?, ?)'
    ).bind(visitor.id, visitor.username || '', message).run();
    const result = await env.DB.prepare('SELECT * FROM visitor_messages ORDER BY id DESC LIMIT 1').first() as Record<string, unknown>;
    return jsonResponse({
      id: result.id,
      visitor_id: result.visitor_id,
      username: result.username || null,
      message: result.message,
      admin_reply: result.admin_reply || null,
      created_at: result.created_at,
    });
  } catch (e) {
    return errorResponse('Invalid request');
  }
}

// GET /api/visitor/messages
async function handleGetVisitorMessages(env: Env): Promise<Response> {
  const result = await env.DB.prepare(
    'SELECT * FROM visitor_messages ORDER BY created_at DESC LIMIT 50'
  ).all();
  return jsonResponse((result.results || []).map(r => ({
    id: (r as Record<string, unknown>).id,
    visitor_id: (r as Record<string, unknown>).visitor_id,
    username: (r as Record<string, unknown>).username || null,
    message: (r as Record<string, unknown>).message,
    admin_reply: (r as Record<string, unknown>).admin_reply || null,
    created_at: (r as Record<string, unknown>).created_at,
  })));
}

// GET /api/admin/visitors
async function handleAdminVisitors(env: Env): Promise<Response> {
  const result = await env.DB.prepare(
    'SELECT id, username, job_position, contact, created_at FROM visitor_users ORDER BY created_at DESC LIMIT 100'
  ).all();
  return jsonResponse((result.results || []).map(r => ({
    ...(r as Record<string, unknown>),
    username: (r as Record<string, unknown>).username || null,
    job_position: (r as Record<string, unknown>).job_position || null,
    contact: (r as Record<string, unknown>).contact || null,
  })));
}

// GET /api/admin/visitors/:id
async function handleAdminVisitorDetail(visitorId: string, env: Env): Promise<Response> {
  const visitor = await env.DB.prepare('SELECT * FROM visitor_users WHERE id = ?').bind(visitorId).first() as Record<string, unknown> | null;
  if (!visitor) return errorResponse('访客不存在', 404);

  const chatLogs = await env.DB.prepare(
    "SELECT id, question, answer, is_unanswered, created_at FROM messages WHERE session_id LIKE ? ORDER BY created_at DESC LIMIT 50"
  ).bind(`visitor_${visitorId}_%`).all();

  const messages = await env.DB.prepare(
    'SELECT * FROM visitor_messages WHERE visitor_id = ? ORDER BY created_at DESC'
  ).bind(visitorId).all();

  return jsonResponse({
    id: visitor.id,
    username: visitor.username || null,
    job_position: visitor.job_position || null,
    contact: visitor.contact || null,
    created_at: visitor.created_at,
    chat_logs: (chatLogs.results || []).map(r => ({
      ...(r as Record<string, unknown>),
      is_unanswered: !!(r as Record<string, unknown>).is_unanswered,
    })),
    messages: (messages.results || []).map(r => ({
      id: (r as Record<string, unknown>).id,
      visitor_id: (r as Record<string, unknown>).visitor_id,
      username: (r as Record<string, unknown>).username || null,
      message: (r as Record<string, unknown>).message,
      admin_reply: (r as Record<string, unknown>).admin_reply || null,
      created_at: (r as Record<string, unknown>).created_at,
    })),
  });
}

// PUT /api/admin/visitors/messages/:id
async function handleUpdateVisitorMessage(messageId: string, request: Request, env: Env): Promise<Response> {
  try {
    const body: Record<string, string> = await request.json();
    if (!body.message) return errorResponse('message is required');
    const existing = await env.DB.prepare('SELECT id FROM visitor_messages WHERE id = ?').bind(messageId).first();
    if (!existing) return errorResponse('留言不存在', 404);
    await env.DB.prepare("UPDATE visitor_messages SET message = ?, updated_at = datetime('now') WHERE id = ?").bind(body.message, messageId).run();
    return jsonResponse({ message: '留言已更新' });
  } catch {
    return errorResponse('Invalid request');
  }
}

// PUT /api/admin/visitors/messages/:id/reply
async function handleReplyVisitorMessage(messageId: string, request: Request, env: Env): Promise<Response> {
  try {
    const body: Record<string, string> = await request.json();
    if (body.admin_reply === undefined) return errorResponse('admin_reply is required');
    const existing = await env.DB.prepare('SELECT id FROM visitor_messages WHERE id = ?').bind(messageId).first();
    if (!existing) return errorResponse('留言不存在', 404);
    await env.DB.prepare("UPDATE visitor_messages SET admin_reply = ?, updated_at = datetime('now') WHERE id = ?").bind(body.admin_reply, messageId).run();
    return jsonResponse({ message: '回复已添加' });
  } catch {
    return errorResponse('Invalid request');
  }
}

// GET /api/site/settings
async function handleGetSettings(env: Env): Promise<Response> {
  const result = await env.DB.prepare('SELECT key, value FROM site_settings').all();
  const settings: Record<string, string> = {};
  for (const row of (result.results || []) as Array<Record<string, string>>) {
    settings[row.key] = row.value;
  }
  return jsonResponse(settings);
}

// PUT /api/site/settings
async function handleUpdateSettings(request: Request, env: Env): Promise<Response> {
  try {
    const body: Record<string, string> = await request.json();
    for (const [key, value] of Object.entries(body)) {
      const existing = await env.DB.prepare('SELECT id FROM site_settings WHERE key = ?').bind(key).first();
      if (existing) {
        await env.DB.prepare("UPDATE site_settings SET value = ?, updated_at = datetime('now') WHERE key = ?").bind(value, key).run();
      } else {
        await env.DB.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?)').bind(key, value).run();
      }
    }
    return jsonResponse({ success: true });
  } catch {
    return errorResponse('Invalid request body');
  }
}

// DELETE /api/site/settings/:key
async function handleDeleteSetting(key: string, env: Env): Promise<Response> {
  await env.DB.prepare('DELETE FROM site_settings WHERE key = ?').bind(key).run();
  return jsonResponse({ success: true });
}

// ── Main Router ──
export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    // Handle CORS preflight
    if (method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    try {
      // ── Public Routes ──
      if (path === '/api/health' && method === 'GET') return handleHealth();
      if (path === '/api/auth/login' && method === 'POST') return handleLogin(request, env);

      // Articles - public
      if (path === '/api/articles' && method === 'GET') return handleListArticles(request, env);
      if (path === '/api/articles/categories' && method === 'GET') return handleListCategories(env);
      const articleId = extractId(path, '/api/articles');
      if (articleId && method === 'GET') return handleGetArticle(articleId, env);

      // Site settings - public GET
      if (path === '/api/site/settings' && method === 'GET') return handleGetSettings(env);

      // Chat - public (no auth required for AI chat)
      if (path === '/api/chat' && method === 'POST') return handleChat(request, env);

      // Visitor - public
      if (path === '/api/visitor/login' && method === 'POST') return handleVisitorLogin(request, env);
      if (path === '/api/visitor/me' && method === 'GET') return handleVisitorMe(url, env);
      if (path === '/api/visitor/messages' && method === 'POST') return handleCreateVisitorMessage(request, env);
      if (path === '/api/visitor/messages' && method === 'GET') return handleGetVisitorMessages(env);

      // ── Protected Routes (JWT required) ──
      const auth = await authMiddleware(request, env);
      if (auth instanceof Response) return auth; // auth failed

      if (path === '/api/articles/all' && method === 'GET') return handleListAllArticles(env);
      if (path === '/api/articles' && method === 'POST') return handleCreateArticle(request, env);
      if (articleId && method === 'PUT') return handleUpdateArticle(articleId, request, env);
      if (articleId && method === 'DELETE') return handleDeleteArticle(articleId, env);

      if (path === '/api/admin/stats' && method === 'GET') return handleAdminStats(env);
      if (path === '/api/admin/password' && method === 'PUT') return handleChangePassword(request, env);
      if (path === '/api/chat/logs' && method === 'GET') return handleChatLogs(env, url);
      if (path === '/api/chat/unanswered-count' && method === 'GET') return handleUnansweredCount(env);

      if (path === '/api/site/settings' && method === 'PUT') return handleUpdateSettings(request, env);
      const settingKeyMatch = path.match(/^\/api\/site\/settings\/(.+)$/);
      if (settingKeyMatch && method === 'DELETE') return handleDeleteSetting(decodeURIComponent(settingKeyMatch[1]), env);

      // Admin visitor routes
      if (path === '/api/admin/visitors' && method === 'GET') return handleAdminVisitors(env);
      const adminVisitorIdMatch = path.match(/^\/api\/admin\/visitors\/(\d+)$/);
      if (adminVisitorIdMatch && method === 'GET') return handleAdminVisitorDetail(adminVisitorIdMatch[1], env);
      const visitorMsgMatch = path.match(/^\/api\/admin\/visitors\/messages\/(\d+)$/);
      if (visitorMsgMatch && method === 'PUT') return handleUpdateVisitorMessage(visitorMsgMatch[1], request, env);
      const visitorReplyMatch = path.match(/^\/api\/admin\/visitors\/messages\/(\d+)\/reply$/);
      if (visitorReplyMatch && method === 'PUT') return handleReplyVisitorMessage(visitorReplyMatch[1], request, env);

      return errorResponse('Not found', 404);
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Internal server error';
      return errorResponse(message, 500);
    }
  },
};
