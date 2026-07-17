// Cloudflare Worker Environment Bindings
export interface Env {
  DB: D1Database;
  AI: any; // Cloudflare Workers AI binding
  LLM_API_KEY?: string;
  LLM_API_URL: string;
  LLM_MODEL: string;
  JWT_SECRET: string;
  ADMIN_USERNAME: string;
  ADMIN_PASSWORD: string;
}

// D1 Row Types
export interface D1Article {
  id: number;
  title: string;
  content_md: string;
  summary: string;
  category: string;
  tags: string;
  is_published: 0 | 1;
  created_at: string;
  updated_at: string;
}

export interface D1Message {
  id: number;
  session_id: string;
  question: string;
  answer: string;
  is_unanswered: number;
  created_at: string;
}

export interface D1SiteSetting {
  id: number;
  key: string;
  value: string;
  updated_at: string;
}

export interface D1User {
  id: number;
  username: string;
  password_hash: string;
  created_at: string;
}

// Request Body Types
export interface ChatRequestBody {
  question: string;
  session_id?: string;
}

export interface LoginRequestBody {
  username: string;
  password: string;
}

export interface ArticleRequestBody {
  title?: string;
  content_md?: string;
  summary?: string;
  category?: string;
  tags?: string;
  is_published?: number;
}

// API Response Types
export interface APIResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

// Visitor Types
export interface VisitorLoginBody {
  username?: string;
  job_position?: string;
  contact?: string;
  session_token?: string;
}

export interface VisitorMessageBody {
  message: string;
  session_token: string;
}

export interface VisitorMessageUpdateBody {
  message?: string;
}

export interface AdminReplyBody {
  admin_reply: string;
}
