import { useState, useRef, useEffect } from 'react'
import { motion } from 'motion/react'
import {
  PaperPlaneRight, User, DotsThree, Clock, ChatCircle,
  TrashSimple, Sparkle, Code, GraduationCap, Medal, Briefcase,
} from '@phosphor-icons/react'
import type { ChatMessage } from '../types'

const suggestions = [
  { icon: Code, label: '技术栈', q: '介绍一下你的技术栈和擅长领域' },
  { icon: Briefcase, label: '项目经历', q: '你做过哪些数据科学项目' },
  { icon: GraduationCap, label: '教育背景', q: '你的教育背景是什么' },
  { icon: Medal, label: '竞赛获奖', q: '你获得过哪些奖项和证书' },
]

const exampleLogs = [
  { q: '介绍一下你的技术栈', time: '2小时前' },
  { q: '量化选股用了什么模型', time: '昨天' },
  { q: '你的教育背景是什么', time: '3天前' },
  { q: '你会哪些数据分析工具', time: '5天前' },
]

function renderMessage(content: string) {
  let html = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
  html = html.replace(/\*(.*?)\*/g, '<em>$1</em>')
  html = html.replace(/```(\w*)\n([\s\S]*?)```/g, '<pre><code class="rounded-lg p-3 my-2 text-xs overflow-x-auto">$2</code></pre>')
  html = html.replace(/`([^`]+)`/g, '<code class="px-1 py-0.5 rounded text-xs">$1</code>')
  html = html.replace(/\n/g, '<br>')
  return html
}

export default function AIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: '你好！我是肖程远，很高兴认识你。你可以问我任何关于我的技能、项目经历、教育背景等方面的问题，我会以第一人称视角为你详细解答。',
    },
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
      inputRef.current.style.height = Math.min(inputRef.current.scrollHeight, 120) + 'px'
    }
  }, [input])

  const sendMessage = async (question?: string) => {
    const q = question || input
    if (!q.trim() || loading) return
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: q }])
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question: q }),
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
          } catch { /* empty */ }
        }
      }
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: '抱歉，发生了错误，请稍后再试。' }])
      setLoading(false)
    }
  }

  const clearChat = () => {
    if (messages.length <= 1) return
    if (!confirm('确定清空所有对话记录？')) return
    setMessages([{
      role: 'assistant',
      content: '你好！我是肖程远，很高兴认识你。你可以问我任何关于我的技能、项目经历、教育背景等方面的问题，我会以第一人称视角为你详细解答。',
    }])
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 md:py-8">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        {/* ─── Sidebar ─── */}
        <div className="md:col-span-1 order-2 md:order-1 space-y-4">
          {/* AI Info Card */}
          <div
            className="p-5 rounded-2xl border text-center"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
          >
            <div
              className="w-14 h-14 rounded-full overflow-hidden border-2 mx-auto mb-2.5 shadow-sm"
              style={{ borderColor: 'var(--accent)' }}
            >
              <img src="/assets/portrait.jpg" alt="肖程远" className="w-full h-full object-cover" />
            </div>
            <h3 className="text-sm font-semibold">肖程远</h3>
            <p className="text-[10px] mt-0.5" style={{ color: 'var(--text-secondary)' }}>
              基于知识库的 AI 分身
            </p>
          </div>

          {/* Quick Questions */}
          <div
            className="p-4 rounded-2xl border"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
          >
            <h3 className="text-xs font-semibold mb-3 flex items-center gap-1.5">
              <Sparkle size={12} style={{ color: 'var(--accent)' }} /> 快速提问
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              {suggestions.map(s => {
                const Icon = s.icon
                return (
                  <button
                    key={s.label}
                    onClick={() => sendMessage(s.q)}
                    className="flex flex-col items-center gap-1 text-[10px] px-2 py-2.5 rounded-xl transition-all duration-200 hover:opacity-75 active:scale-[0.97]"
                    style={{ backgroundColor: 'var(--bg-secondary)' }}
                  >
                    <Icon size={14} style={{ color: 'var(--accent)' }} />
                    {s.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Recent Q&A */}
          <div
            className="p-4 rounded-2xl border"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
          >
            <h3 className="text-xs font-semibold mb-3 flex items-center gap-1.5">
              <Clock size={12} style={{ color: 'var(--accent)' }} /> 近期问答
            </h3>
            <div className="space-y-2">
              {exampleLogs.map((log, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(log.q)}
                  className="block w-full text-left transition-opacity duration-200 hover:opacity-70"
                >
                  <span className="text-xs line-clamp-1">{log.q}</span>
                  <span className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                    {log.time}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ─── Chat Main ─── */}
        <div className="md:col-span-3 order-1 md:order-2">
          <div
            className="rounded-2xl border overflow-hidden flex flex-col"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
          >
            {/* Header */}
            <div
              className="px-5 py-3 border-b flex items-center justify-between"
              style={{ borderColor: 'var(--border)' }}
            >
              <div className="flex items-center gap-2.5">
                <div
                  className="w-8 h-8 rounded-full overflow-hidden border-2 flex-shrink-0"
                  style={{ borderColor: 'var(--accent)' }}
                >
                  <img src="/assets/portrait.jpg" alt="AI" className="w-full h-full object-cover" />
                </div>
                <div>
                  <p className="text-sm font-medium leading-tight">肖程远 · AI 助手</p>
                  <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>
                    在线 · 基于知识库回答
                  </p>
                </div>
              </div>
              <button
                onClick={clearChat}
                className="flex items-center gap-1 text-[10px] px-2.5 py-1.5 rounded-lg transition-all duration-200 hover:opacity-70 active:scale-[0.97]"
                style={{ color: 'var(--text-secondary)', backgroundColor: 'var(--bg-secondary)' }}
              >
                <TrashSimple size={11} /> 清空
              </button>
            </div>

            {/* Messages */}
            <div
              className="flex-1 min-h-[400px] max-h-[520px] overflow-y-auto p-5 space-y-4"
              style={{ backgroundColor: 'var(--bg-primary)' }}
            >
              {messages.length === 1 && messages[0].role === 'assistant' && !loading && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-[10px] text-center pt-2 pb-1"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  选择上面的问题或直接输入开始对话
                </motion.p>
              )}
              {messages.map((msg, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex gap-2.5 items-start ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                >
                  <div
                    className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 mt-0.5"
                    style={{
                      border: msg.role === 'assistant' ? '2px solid var(--accent)' : 'none',
                      backgroundColor: msg.role === 'user' ? 'var(--accent)' : 'transparent',
                    }}
                  >
                    {msg.role === 'assistant' ? (
                      <img src="/assets/portrait.jpg" alt="肖程远" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white">
                        <User size={14} weight="fill" />
                      </div>
                    )}
                  </div>
                  <div
                    className="max-w-[75%] px-4 py-2.5 text-sm leading-relaxed"
                    style={{
                      backgroundColor: msg.role === 'user' ? 'var(--accent)' : 'var(--card)',
                      color: msg.role === 'user' ? 'white' : 'var(--text-primary)',
                      borderRadius: msg.role === 'user' ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      border: msg.role === 'user' ? 'none' : '1px solid var(--border)',
                    }}
                  >
                    {msg.role === 'assistant' ? (
                      <span dangerouslySetInnerHTML={{ __html: renderMessage(msg.content) }} />
                    ) : (
                      msg.content
                    )}
                  </div>
                </motion.div>
              ))}
              {loading && (
                <div className="flex gap-2.5 items-start">
                  <div
                    className="w-7 h-7 rounded-full overflow-hidden flex-shrink-0 mt-0.5"
                    style={{ border: '2px solid var(--accent)' }}
                  >
                    <img src="/assets/portrait.jpg" alt="肖程远" className="w-full h-full object-cover" />
                  </div>
                  <div
                    className="px-4 py-3 rounded-2xl"
                    style={{ backgroundColor: 'var(--card)', border: '1px solid var(--border)' }}
                  >
                    <DotsThree size={20} weight="bold" style={{ color: 'var(--accent)' }} />
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input */}
            <div className="p-4" style={{ borderTop: '1px solid var(--border)' }}>
              <div className="flex gap-2 items-end">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="输入你想了解的问题..."
                  rows={1}
                  className="flex-1 px-4 py-2.5 rounded-xl border text-sm outline-none resize-none transition-all duration-200 focus:border-[var(--accent)]"
                  style={{
                    borderColor: 'var(--border)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    maxHeight: '120px',
                  }}
                  disabled={loading}
                />
                <button
                  onClick={() => sendMessage()}
                  disabled={loading}
                  className="px-5 py-2.5 rounded-xl text-white transition-all duration-200 hover:opacity-90 disabled:opacity-50 flex items-center gap-1.5 h-[42px] active:scale-[0.97]"
                  style={{ backgroundColor: 'var(--accent)' }}
                >
                  <PaperPlaneRight size={15} weight="bold" />
                </button>
              </div>
              <p className="text-[10px] mt-1.5 text-center" style={{ color: 'var(--text-secondary)' }}>
                Enter 发送 · Shift+Enter 换行
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
