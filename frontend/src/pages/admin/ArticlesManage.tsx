import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import type { ArticleListItem } from '../../types'

export default function ArticlesManage() {
  const [articles, setArticles] = useState<ArticleListItem[]>([])

  useEffect(() => {
    api.get<ArticleListItem[]>('/articles/all').then(setArticles).catch(() => {})
  }, [])

  const handleDelete = async (id: number) => {
    if (!confirm('确认删除？')) return
    await api.delete(`/articles/${id}`)
    setArticles(prev => prev.filter(a => a.id !== id))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">📝 知识库管理</h1>
        <Link to="/admin/articles/new" className="px-4 py-2 rounded-lg text-sm text-white"
          style={{ backgroundColor: 'var(--accent)' }}>+ 新建文章</Link>
      </div>
      <div className="space-y-2">
        {articles.map(a => (
          <div key={a.id} className="flex items-center justify-between p-4 rounded-lg border"
            style={{ borderColor: 'var(--text-secondary)' }}>
            <div>
              <span className="font-medium">{a.title}</span>
              <span className="text-xs ml-2" style={{ color: 'var(--text-secondary)' }}>{a.category}</span>
            </div>
            <div className="flex gap-2">
              <Link to={`/admin/articles/${a.id}/edit`} className="text-xs px-3 py-1 rounded"
                style={{ backgroundColor: 'var(--bg-secondary)' }}>编辑</Link>
              <button onClick={() => handleDelete(a.id)} className="text-xs px-3 py-1 rounded text-white"
                style={{ backgroundColor: '#ef4444' }}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
