import { useEffect, useState, useCallback } from 'react'
import { api } from '../../api/client'
import AdminTable from '../../components/admin/AdminTable'
import AdminModal from '../../components/admin/AdminModal'
import LoadingSkeleton from '../../components/admin/LoadingSkeleton'
import { ArrowClockwise } from '@phosphor-icons/react'

interface MessageLog {
  id: number
  question: string
  answer: string
  is_unanswered: number
  created_at: string
}

export default function ChatLogs() {
  const [logs, setLogs] = useState<MessageLog[]>([])
  const [filter, setFilter] = useState<'all' | 'unanswered'>('all')
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState<MessageLog | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  const fetchLogs = useCallback(() => {
    const params = filter === 'unanswered' ? '?unanswered=1' : ''
    return api.get<MessageLog[]>(`/chat/logs${params}`)
  }, [filter])

  useEffect(() => {
    fetchLogs()
      .then(setLogs)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [fetchLogs])

  const handleRefresh = async () => {
    setRefreshing(true)
    try {
      const data = await fetchLogs()
      setLogs(data)
    } catch {}
    setRefreshing(false)
  }

  if (loading) return <LoadingSkeleton rows={6} />

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold">问答记录</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>共 {logs.length} 条记录</p>
        </div>
        <div className="flex gap-2 ml-auto">
          <button onClick={handleRefresh} disabled={refreshing}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 hover:opacity-80"
            style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
            <ArrowClockwise size={13} className={refreshing ? 'animate-spin' : ''} />
            刷新
          </button>
          <button onClick={() => setFilter('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === 'all' ? 'text-white' : 'opacity-60 hover:opacity-100'}`}
            style={{ backgroundColor: filter === 'all' ? 'var(--accent)' : 'var(--bg-secondary)' }}>全部</button>
          <button onClick={() => setFilter('unanswered')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 ${filter === 'unanswered' ? 'text-white' : 'opacity-60 hover:opacity-100'}`}
            style={{ backgroundColor: filter === 'unanswered' ? '#ef4444' : 'var(--bg-secondary)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-current" />
            未回答
          </button>
        </div>
      </div>

      <AdminTable
        columns={[
          { key: 'question', label: '问题', render: l => (
            <span className="line-clamp-1 max-w-xs block">{l.question}</span>
          )},
          { key: 'is_unanswered', label: '状态', width: '80px', render: l =>
            l.is_unanswered === 1 ? (
              <span className="text-xs px-2 py-0.5 rounded-full text-white" style={{ backgroundColor: '#ef4444' }}>未回答</span>
            ) : (
              <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: '#22c55e30', color: '#22c55e' }}>已回答</span>
            )
          },
          { key: 'created_at', label: '时间', width: '170px', sortable: true, render: l =>
            new Date(l.created_at).toLocaleString()
          },
        ]}
        data={logs as any}
        keyField="id"
        searchPlaceholder="搜索问题内容..."
        pageSize={15}
        onRowClick={l => setSelected(l as MessageLog)}
      />

      <AdminModal open={selected !== null} onClose={() => setSelected(null)} title="问答详情">
        {selected && (
          <div className="space-y-4">
            <div>
              <strong className="text-xs" style={{ color: 'var(--accent)' }}>问题</strong>
              <p className="mt-1 text-sm">{selected.question}</p>
            </div>
            <div>
              <strong className="text-xs" style={{ color: 'var(--text-secondary)' }}>回答</strong>
              <p className={`mt-1 text-sm whitespace-pre-wrap ${selected.is_unanswered === 1 ? 'opacity-50' : ''}`}>
                {selected.answer || '(空)'}
              </p>
            </div>
            <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
              {new Date(selected.created_at).toLocaleString()}
            </p>
          </div>
        )}
      </AdminModal>
    </div>
  )
}
