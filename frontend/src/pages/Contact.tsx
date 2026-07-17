import { useState, useEffect } from 'react'
import { motion } from 'motion/react'
import { EnvelopeSimple, Phone, ChatCircle, QrCode, SignIn, PaperPlaneRight, UserCircle } from '@phosphor-icons/react'
import { api, getVisitorInfo, setVisitorInfo } from '../api/client'
import type { VisitorInfo, VisitorMessageItem } from '../types'

const contacts = [
  { icon: EnvelopeSimple, label: '邮箱', value: '3074783733@qq.com', href: 'mailto:3074783733@qq.com' },
  { icon: Phone, label: '电话', value: '19534559071', href: 'tel:19534559071' },
]

const ease = [0.16, 1, 0.3, 1] as const

export default function Contact() {
  const [visitor, setVisitor] = useState<VisitorInfo | null>(null)
  const [vUsername, setVUsername] = useState('')
  const [vJob, setVJob] = useState('')
  const [vContact, setVContact] = useState('')
  const [vLoading, setVLoading] = useState(false)

  // 留言板
  const [messages, setMessages] = useState<VisitorMessageItem[]>([])
  const [newMessage, setNewMessage] = useState('')
  const [msgLoading, setMsgLoading] = useState(false)

  useEffect(() => {
    const saved = getVisitorInfo()
    if (saved) {
      setVisitor(saved)
      setVUsername(saved.username || '')
      setVJob(saved.job_position || '')
      setVContact(saved.contact || '')
    }
    loadMessages()
  }, [])

  const loadMessages = () => {
    api.get<VisitorMessageItem[]>('/visitor/messages')
      .then(setMessages)
      .catch(() => {})
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!vUsername.trim() && !vJob.trim()) return
    setVLoading(true)
    try {
      const payload: any = {}
      if (vUsername.trim()) payload.username = vUsername.trim()
      if (vJob.trim()) payload.job_position = vJob.trim()
      if (vContact.trim()) payload.contact = vContact.trim()
      if (visitor?.session_token) payload.session_token = visitor.session_token

      const res = await api.post<VisitorInfo>('/visitor/login', payload)
      setVisitorInfo(res)
      setVisitor(res)
    } catch (err: any) {
      console.error('登录失败', err)
    }
    setVLoading(false)
  }

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !visitor?.session_token || msgLoading) return
    setMsgLoading(true)
    try {
      await api.post('/visitor/messages', {
        message: newMessage.trim(),
        session_token: visitor.session_token,
      })
      setNewMessage('')
      loadMessages()
    } catch (err: any) {
      console.error('留言失败', err)
    }
    setMsgLoading(false)
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 md:py-20">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
        className="mb-10"
      >
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">联系方式</h1>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
          欢迎联系，期待与您交流
        </p>
      </motion.div>

      {/* Contact Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
        {contacts.map((item, i) => {
          const Icon = item.icon
          return (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06, duration: 0.4, ease }}
            >
              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-5 rounded-2xl border transition-all duration-200 hover:shadow-sm active:scale-[0.98]"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
              >
                <div
                  className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: 'var(--accent-light)', color: 'var(--accent)' }}
                >
                  <Icon size={20} weight="duotone" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>
                    {item.label}
                  </div>
                  <div className="text-sm font-medium truncate">{item.value}</div>
                </div>
              </a>
            </motion.div>
          )
        })}
      </div>

      {/* QQ + WeChat */}
      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-16"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12, duration: 0.4, ease }}
      >
        {/* QQ */}
        <div className="p-6 md:p-8 rounded-2xl border text-center"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}>
          <div className="flex items-center justify-center gap-2 mb-5">
            <ChatCircle size={18} style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-semibold">QQ</h2>
          </div>
          <div className="flex flex-col items-center gap-4">
            <div className="w-36 h-36 rounded-2xl overflow-hidden border-2 shadow-sm"
              style={{ borderColor: 'var(--border)' }}>
              <img src="/assets/qq.jpg" alt="QQ二维码" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-sm font-medium">
                QQ号：<span style={{ color: 'var(--accent)' }}>3074783733</span>
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                扫描二维码或搜索QQ号添加好友
              </p>
            </div>
          </div>
        </div>

        {/* WeChat */}
        <div className="p-6 md:p-8 rounded-2xl border text-center"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}>
          <div className="flex items-center justify-center gap-2 mb-5">
            <QrCode size={18} style={{ color: 'var(--accent)' }} />
            <h2 className="text-sm font-semibold">微信</h2>
          </div>
          <div className="flex flex-col items-center gap-4">
            <div className="w-36 h-36 rounded-2xl overflow-hidden border-2 shadow-sm"
              style={{ borderColor: 'var(--border)' }}>
              <img src="/assets/wechat.jpg" alt="微信二维码" className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-sm font-medium">
                微信号：<span style={{ color: 'var(--accent)' }}>XovoeF_Mar31</span>
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                扫描二维码或搜索微信号添加好友
              </p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Bottom: Login + Message Board */}
      <div className="border-t pt-10" style={{ borderColor: 'var(--border)' }}>
        <motion.h2
          className="text-xl font-bold mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          在线联系
        </motion.h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left: Login / Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <div className="p-6 rounded-2xl border"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}>
              <div className="flex items-center gap-2 mb-4">
                <SignIn size={16} style={{ color: 'var(--accent)' }} />
                <h3 className="text-sm font-semibold">填写信息</h3>
              </div>
              <form onSubmit={handleLogin} className="space-y-3">
                <input value={vUsername} onChange={e => setVUsername(e.target.value)}
                  placeholder="请输入称呼，如X先生/女士"
                  className="w-full px-4 py-2.5 rounded-lg border text-sm"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                <input value={vJob} onChange={e => setVJob(e.target.value)}
                  placeholder="如有招聘需求，请填写岗位名称"
                  className="w-full px-4 py-2.5 rounded-lg border text-sm"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                <input value={vContact} onChange={e => setVContact(e.target.value)}
                  placeholder="其他联系方式（微信号/QQ号等）"
                  className="w-full px-4 py-2.5 rounded-lg border text-sm"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                <p className="text-[11px]" style={{ color: 'var(--text-secondary)' }}>称呼和招聘岗位至少填一个即可</p>
                <button type="submit" disabled={vLoading || (!vUsername.trim() && !vJob.trim())}
                  className="w-full py-2.5 rounded-lg text-sm text-white transition-all hover:opacity-90 disabled:opacity-40"
                  style={{ backgroundColor: 'var(--accent)' }}>
                  {vLoading ? '处理中...' : visitor ? '更新信息' : '立即联系'}
                </button>
              </form>
              {visitor && (
                <p className="text-xs mt-3 flex items-center gap-1" style={{ color: '#22c55e' }}>
                  <span className="w-1.5 h-1.5 rounded-full bg-current inline-block" />
                  已登录，可直接在右侧留言
                </p>
              )}
            </div>
          </motion.div>

          {/* Right: Message Board */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            <div className="p-6 rounded-2xl border"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}>
              <div className="flex items-center gap-2 mb-4">
                <ChatCircle size={16} style={{ color: 'var(--accent)' }} />
                <h3 className="text-sm font-semibold">留言板</h3>
              </div>

              {/* Message input */}
              {visitor ? (
                <div className="flex gap-2 mb-5">
                  <input value={newMessage} onChange={e => setNewMessage(e.target.value)}
                    placeholder="输入您的留言..."
                    className="flex-1 px-4 py-2.5 rounded-lg border text-sm"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())} />
                  <button onClick={handleSendMessage} disabled={!newMessage.trim() || msgLoading}
                    className="px-4 py-2.5 rounded-lg text-white transition-all hover:opacity-90 disabled:opacity-40 flex items-center gap-1.5"
                    style={{ backgroundColor: 'var(--accent)' }}>
                    <PaperPlaneRight size={14} />
                    {msgLoading ? '...' : '发布'}
                  </button>
                </div>
              ) : (
                <div className="mb-5 p-3 rounded-xl text-xs text-center"
                  style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                  请先在左侧登录后留言
                </div>
              )}

              {/* Messages list */}
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {messages.length === 0 ? (
                  <p className="text-xs text-center py-6" style={{ color: 'var(--text-secondary)' }}>
                    暂无留言，快来留下第一条吧
                  </p>
                ) : messages.map(msg => (
                  <div key={msg.id} className="p-3 rounded-xl"
                    style={{ backgroundColor: 'var(--bg-secondary)' }}>
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <UserCircle size={13} style={{ color: 'var(--accent)' }} />
                      <span className="text-xs font-medium">{msg.username || '匿名用户'}</span>
                      <span className="text-[10px] ml-auto" style={{ color: 'var(--text-secondary)' }}>
                        {new Date(msg.created_at).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed">{msg.message}</p>
                    {msg.admin_reply && (
                      <div className="mt-2 p-2.5 rounded-lg text-xs"
                        style={{ backgroundColor: 'color-mix(in srgb, var(--accent) 8%, transparent)', borderLeft: '2px solid var(--accent)' }}>
                        <span className="font-medium" style={{ color: 'var(--accent)' }}>管理员回复：</span>
                        {msg.admin_reply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
