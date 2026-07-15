import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/client'
import type { Article } from '../types'
import MarkdownRender from '../components/MarkdownRender'

export default function KnowledgeArticle() {
  const { id } = useParams()
  const [article, setArticle] = useState<Article | null>(null)

  useEffect(() => {
    if (id) api.get<Article>(`/articles/${id}`).then(setArticle).catch(() => {})
  }, [id])

  if (!article) return <div className="p-12 text-center opacity-50">加载中...</div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link to="/knowledge" className="text-sm mb-6 inline-block hover:opacity-70" style={{ color: 'var(--text-secondary)' }}>← 返回知识库</Link>
      <article>
        <h1 className="text-3xl font-bold tracking-tight mb-4">{article.title}</h1>
        <div className="flex gap-2 mb-6 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <span className="px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-secondary)' }}>{article.category}</span>
          <span>{new Date(article.created_at).toLocaleDateString()}</span>
        </div>
        <MarkdownRender content={article.content_md} />
      </article>
    </div>
  )
}
