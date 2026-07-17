import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { MagnifyingGlass, Tag, Clock, ArrowRight } from '@phosphor-icons/react'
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

  const ease = [0.16, 1, 0.3, 1] as const

  return (
    <div className="max-w-5xl mx-auto px-4 py-16 md:py-20">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
        className="mb-10"
      >
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">知识库</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          技术笔记与学习心得
        </p>
      </motion.div>

      {/* Search row */}
      <motion.div
        className="flex gap-3 mb-6"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08, duration: 0.4, ease }}
      >
        <div className="relative flex-1">
          <MagnifyingGlass
            size={15}
            className="absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--text-secondary)' }}
          />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSearch()}
            placeholder="搜索文章..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border text-sm outline-none transition-all duration-200 focus:border-[var(--accent)]"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--card)',
              color: 'var(--text-primary)',
            }}
          />
        </div>
        <button
          onClick={handleSearch}
          className="px-5 py-2.5 rounded-xl text-sm font-medium text-white transition-all duration-200 hover:opacity-90 active:scale-[0.97]"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          搜索
        </button>
      </motion.div>

      {/* Category filters */}
      <motion.div
        className="flex gap-2 mb-8 flex-wrap"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.12, duration: 0.4 }}
      >
        <button
          onClick={() => setActiveCategory('')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 active:scale-[0.97]"
          style={{
            backgroundColor: activeCategory === '' ? 'var(--accent)' : 'var(--bg-secondary)',
            color: activeCategory === '' ? 'white' : 'var(--text-secondary)',
          }}
        >
          <Tag size={11} weight="fill" />
          全部
        </button>
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setActiveCategory(c)}
            className="px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-200 active:scale-[0.97]"
            style={{
              backgroundColor: activeCategory === c ? 'var(--accent)' : 'var(--bg-secondary)',
              color: activeCategory === c ? 'white' : 'var(--text-secondary)',
            }}
          >
            {c}
          </button>
        ))}
      </motion.div>

      {/* Article list */}
      {articles.length === 0 ? (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm text-center py-12"
          style={{ color: 'var(--text-secondary)' }}
        >
          暂无文章
        </motion.p>
      ) : (
        <div className="grid gap-4">
          {articles.map((a, i) => (
            <motion.div
              key={a.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.4, ease }}
            >
              <Link
                to={`/knowledge/${a.id}`}
                className="group block p-5 md:p-6 rounded-2xl border transition-all duration-300 hover:shadow-sm active:scale-[0.99]"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
              >
                <div className="flex items-center gap-2 mb-2.5">
                  <span
                    className="inline-flex items-center gap-1 text-[10px] px-2.5 py-0.5 rounded-full font-medium"
                    style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}
                  >
                    <Tag size={10} />
                    {a.category}
                  </span>
                </div>
                <h2 className="text-base md:text-lg font-semibold mb-1.5 group-hover:opacity-70 transition-opacity leading-snug">
                  {a.title}
                </h2>
                <p className="text-sm leading-relaxed line-clamp-2" style={{ color: 'var(--text-secondary)' }}>
                  {a.summary}
                </p>
                <div className="flex items-center gap-1.5 mt-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <Clock size={12} />
                  <span>{new Date(a.created_at).toLocaleDateString()}</span>
                  <ArrowRight
                    size={12}
                    className="ml-auto opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0 transition-all duration-200"
                    style={{ color: 'var(--accent)' }}
                  />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
