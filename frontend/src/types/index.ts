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
