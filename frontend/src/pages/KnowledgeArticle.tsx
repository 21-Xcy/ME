import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Tag, Clock } from '@phosphor-icons/react'
import { api } from '../api/client'
import type { Article } from '../types'
import MarkdownRender from '../components/MarkdownRender'

export default function KnowledgeArticle() {
  const { id } = useParams()
  const [article, setArticle] = useState<Article | null>(null)

  useEffect(() => {
    if (id) api.get<Article>(`/articles/${id}`).then(setArticle).catch(() => {})
  }, [id])

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <div
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm"
          style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
        >
          <Clock size={16} className="animate-spin" />
          加载中...
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-16">
      <Link
        to="/knowledge"
        className="inline-flex items-center gap-1.5 text-sm mb-8 transition-opacity hover:opacity-70"
        style={{ color: 'var(--text-secondary)' }}
      >
        <ArrowLeft size={14} />
        返回知识库
      </Link>

      <article>
        <h1 className="text-3xl font-bold tracking-tight mb-4">{article.title}</h1>

        <div className="flex items-center gap-3 mb-8 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <span
            className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full"
            style={{ backgroundColor: 'var(--bg-secondary)' }}
          >
            <Tag size={10} />
            {article.category}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock size={11} />
            {new Date(article.created_at).toLocaleDateString()}
          </span>
        </div>

        <div className="prose prose-sm max-w-none" style={{ color: 'var(--text-primary)' }}>
          <MarkdownRender content={article.content_md} />
        </div>
      </article>
    </div>
  )
}
