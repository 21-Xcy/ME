import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import type { Article } from '../../types'

export default function ArticleEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [form, setForm] = useState({ title: '', content_md: '', summary: '', category: '', tags: '' })

  useEffect(() => {
    if (id) {
      api.get<Article>(`/articles/${id}`).then(a => setForm({
        title: a.title, content_md: a.content_md, summary: a.summary, category: a.category, tags: a.tags
      })).catch(() => {})
    }
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isEdit) {
      await api.put(`/articles/${id}`, form)
    } else {
      await api.post('/articles', { ...form, is_published: true })
    }
    navigate('/admin/articles')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{isEdit ? '编辑文章' : '新建文章'}</h1>
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-4">
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
          placeholder="标题" required
          className="w-full px-4 py-2 rounded-lg border text-sm"
          style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
        <div className="flex gap-4">
          <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
            placeholder="分类" className="flex-1 px-4 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
          <input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })}
            placeholder="标签（逗号分隔）" className="flex-1 px-4 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
        </div>
        <input value={form.summary} onChange={e => setForm({ ...form, summary: e.target.value })}
          placeholder="摘要" className="w-full px-4 py-2 rounded-lg border text-sm"
          style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
        <textarea value={form.content_md} onChange={e => setForm({ ...form, content_md: e.target.value })}
          placeholder="内容（Markdown）" rows={16} required
          className="w-full px-4 py-2 rounded-lg border text-sm font-mono resize-y"
          style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
        <div className="flex gap-3">
          <button type="submit" className="px-6 py-2 rounded-lg text-sm text-white"
            style={{ backgroundColor: 'var(--accent)' }}>{isEdit ? '更新' : '发布'}</button>
          <button type="button" onClick={() => navigate('/admin/articles')}
            className="px-6 py-2 rounded-lg text-sm border"
            style={{ borderColor: 'var(--text-secondary)' }}>取消</button>
        </div>
      </form>
    </div>
  )
}
