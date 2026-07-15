import { useEffect, useState } from 'react'
import { api } from '../../api/client'

interface MessageLog { id: number; question: string; answer: string; created_at: string }

export default function ChatLogs() {
  const [logs, setLogs] = useState<MessageLog[]>([])

  useEffect(() => {
    api.get<MessageLog[]>('/chat/logs').then(setLogs).catch(() => {})
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">💬 问答记录</h1>
      <div className="space-y-3">
        {logs.map(log => (
          <div key={log.id} className="p-4 rounded-lg border" style={{ borderColor: 'var(--text-secondary)' }}>
            <div className="flex items-start gap-2 mb-2">
              <span className="font-medium text-sm">Q:</span>
              <span className="text-sm">{log.question}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-medium text-sm" style={{ color: 'var(--accent)' }}>A:</span>
              <span className="text-sm line-clamp-3" style={{ color: 'var(--text-secondary)' }}>{log.answer}</span>
            </div>
            <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
              {new Date(log.created_at).toLocaleString()}
            </p>
          </div>
        ))}
        {logs.length === 0 && <p className="text-sm opacity-50">暂无问答记录</p>}
      </div>
    </div>
  )
}
