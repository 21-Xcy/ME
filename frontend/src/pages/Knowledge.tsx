import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { ArticleListItem } from '../types'

export default function Knowledge() {
  const [articles, setArticles] = useState<ArticleListItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [activeCategory, setActiveCategory] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    const params = activeCategory ? `?category=${activeCategory}` : ''
    api.get<ArticleListItem[]>(`/articles${params}`).then(setArticles).catch(() => {})
    api.get<string[]>('/articles/categories').then(setCategories).catch(() => {})
  }, [activeCategory])

  const handleSearch = async () => {
    const res = await api.get<ArticleListItem[]>(`/articles?search=${search}`).catch(() => [] as ArticleListItem[])
    setArticles(res)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-6">知识库</h1>

      <div className="flex gap-3 mb-8 flex-wrap">
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder="搜索文章..."
          className="flex-1 min-w-[200px] px-4 py-2 rounded-lg border text-sm"
          style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
        />
        <button onClick={handleSearch}
          className="px-4 py-2 rounded-lg text-sm text-white"
          style={{ backgroundColor: 'var(--accent)' }}>搜索</button>
      </div>

      <div className="flex gap-2 mb-8 flex-wrap text-sm">
        <button onClick={() => setActiveCategory('')}
          className={`px-3 py-1 rounded-full ${activeCategory === '' ? 'text-white' : ''}`}
          style={{ backgroundColor: activeCategory === '' ? 'var(--accent)' : 'var(--bg-secondary)' }}>全部</button>
        {categories.map(c => (
          <button key={c} onClick={() => setActiveCategory(c)}
            className={`px-3 py-1 rounded-full ${activeCategory === c ? 'text-white' : ''}`}
            style={{ backgroundColor: activeCategory === c ? 'var(--accent)' : 'var(--bg-secondary)' }}>{c}</button>
        ))}
      </div>

      <div className="grid gap-4">
        {articles.map(a => (
          <Link key={a.id} to={`/knowledge/${a.id}`}
            className="block p-6 rounded-xl border transition hover:scale-[1.005]"
            style={{ borderColor: 'var(--text-secondary)' }}>
            <div className="flex items-start gap-2 mb-1">
              <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-secondary)' }}>{a.category}</span>
            </div>
            <h2 className="text-lg font-semibold mb-1">{a.title}</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{a.summary}</p>
            <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>{new Date(a.created_at).toLocaleDateString()}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
