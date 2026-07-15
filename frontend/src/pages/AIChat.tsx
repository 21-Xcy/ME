import { useState, useRef, useEffect } from 'react'
import type { ChatMessage } from '../types'

export default function AIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: '你好！我是肖程远的 AI 知识助手。我可以帮你了解他的技能、项目经历、教育背景等任何信息。请问你想了解什么？' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const question = input
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: question }])
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      })
      const reader = res.body?.getReader()
      if (!reader) return

      setMessages(prev => [...prev, { role: 'assistant', content: '' }])

      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const text = decoder.decode(value)
        const lines = text.split('\n').filter(l => l.startsWith('data: '))
        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.text) {
              fullText += data.text
              setMessages(prev => {
                const newMsgs = [...prev]
                newMsgs[newMsgs.length - 1] = { role: 'assistant', content: fullText }
                return newMsgs
              })
            }
            if (data.done) setLoading(false)
          } catch { }
        }
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: '抱歉，发生了错误，请稍后再试。' }])
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-6">🤖 AI 问答</h1>

      <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--text-secondary)' }}>
        <div className="p-6 min-h-[400px] max-h-[500px] overflow-y-auto space-y-4" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                style={{ backgroundColor: msg.role === 'user' ? '#1e293b' : 'var(--accent)', color: 'white' }}>
                {msg.role === 'user' ? '👤' : '🤖'}
              </div>
              <div className={`max-w-[80%] px-4 py-3 rounded-xl text-sm leading-relaxed ${
                msg.role === 'user' ? 'text-white' : ''
              }`}
                style={{
                  backgroundColor: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-primary)',
                  borderRadius: msg.role === 'user' ? '12px 0 12px 12px' : '0 12px 12px 12px',
                }}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                style={{ backgroundColor: 'var(--accent)', color: 'white' }}>🤖</div>
              <div className="flex items-center gap-1 px-4 py-3">
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent)' }} />
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent)', animationDelay: '0.2s' }} />
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent)', animationDelay: '0.4s' }} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 border-t flex gap-2" style={{ borderColor: 'var(--text-secondary)' }}>
          <input
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="输入你想了解的问题..."
            className="flex-1 px-4 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            disabled={loading}
          />
          <button onClick={sendMessage} disabled={loading}
            className="px-5 py-2 rounded-lg text-sm text-white transition hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent)' }}>发送</button>
        </div>
      </div>
    </div>
  )
}
