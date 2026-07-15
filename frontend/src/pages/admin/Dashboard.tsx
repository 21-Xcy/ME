import { useEffect, useState } from 'react'
import { api } from '../../api/client'

export default function Dashboard() {
  const [stats, setStats] = useState({ total_articles: 0, published_articles: 0, total_messages: 0 })

  useEffect(() => {
    api.get<typeof stats>('/admin/stats').then(setStats).catch(() => {})
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">📊 仪表盘</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: '文章总数', value: stats.total_articles },
          { label: '已发布', value: stats.published_articles },
          { label: '问答记录', value: stats.total_messages },
        ].map(s => (
          <div key={s.label} className="p-6 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
            <div className="text-3xl font-bold">{s.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
