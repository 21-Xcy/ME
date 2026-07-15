import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { ArticleListItem } from '../types'

export default function Home() {
  const [articles, setArticles] = useState<ArticleListItem[]>([])

  useEffect(() => {
    api.get<ArticleListItem[]>('/articles?size=3').then(setArticles).catch(() => {})
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="py-24 px-4 text-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <p className="text-sm tracking-widest mb-4" style={{ color: 'var(--text-secondary)' }}>数据科学与全栈开发</p>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4">肖程远</h1>
        <p className="text-lg mb-8" style={{ color: 'var(--text-secondary)' }}>用数据讲故事，用代码造工具</p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link to="/resume" className="px-6 py-3 rounded-lg text-white text-sm font-medium transition hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}>📄 查看简历</Link>
          <Link to="/ai-chat" className="px-6 py-3 rounded-lg text-sm font-medium transition hover:opacity-90 border"
            style={{ borderColor: 'var(--text-secondary)', color: 'var(--text-primary)' }}>🤖 问我任何问题</Link>
        </div>
      </section>

      {/* Quick Links */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: '📚', title: '知识库', desc: '技术笔记与学习心得', link: '/knowledge' },
            { icon: '🤖', title: 'AI 助手', desc: '基于知识库智能问答', link: '/ai-chat' },
            { icon: '📊', title: '项目', desc: '数据科学实战项目', link: '/projects' },
          ].map(item => (
            <Link key={item.title} to={item.link}
              className="p-8 rounded-xl text-center transition hover:scale-[1.02] border"
              style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)' }}>
              <div className="text-4xl mb-3">{item.icon}</div>
              <h3 className="font-semibold mb-1">{item.title}</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Articles + Stats */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
            <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--text-secondary)' }}>📌 最新文章</h3>
            {articles.length === 0 && <p className="text-sm opacity-50">暂无文章</p>}
            {articles.map(a => (
              <Link key={a.id} to={`/knowledge/${a.id}`}
                className="block py-2 text-sm hover:opacity-70">▸ {a.title}</Link>
            ))}
          </div>
          <div className="p-6 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
            <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--text-secondary)' }}>⚡ 数据快照</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { num: articles.length, label: '知识文章' },
                { num: '3', label: '项目' },
                { num: '6', label: '证书' },
                { num: '4', label: '获奖' },
              ].map(s => (
                <div key={s.label}>
                  <div className="text-2xl font-bold">{s.num}</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
