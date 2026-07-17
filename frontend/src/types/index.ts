export interface Article {
  id: number
  title: string
  content_md: string
  summary: string
  category: string
  tags: string
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface ArticleListItem {
  id: number
  title: string
  summary: string
  category: string
  tags: string
  created_at: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export interface VisitorInfo {
  session_token: string
  username?: string | null
  job_position?: string | null
  contact?: string | null
  id: number
}

export interface VisitorMessageItem {
  id: number
  visitor_id: number
  username?: string | null
  message: string
  admin_reply?: string | null
  created_at: string
}

export interface AdminVisitor {
  id: number
  username?: string | null
  job_position?: string | null
  contact?: string | null
  created_at: string
}

export interface AdminVisitorDetail extends AdminVisitor {
  chat_logs: Array<{
    id: number
    question: string
    answer: string
    is_unanswered: boolean
    created_at: string
  }>
  messages: VisitorMessageItem[]
}
