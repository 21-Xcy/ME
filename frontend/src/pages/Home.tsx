import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, FileText, ChatCircle, Medal, ProjectorScreen, EnvelopeSimple, GraduationCap, User, SignIn, CheckCircle } from '@phosphor-icons/react'
import { api, setVisitorInfo, getVisitorInfo, clearVisitor } from '../api/client'
import type { VisitorInfo } from '../types'

const quickLinks = [
  { icon: FileText, label: '简历', desc: '查看我的完整简历', link: '/resume' },
  { icon: ProjectorScreen, label: '项目经历', desc: '数据科学实战项目', link: '/projects' },
  { icon: Medal, label: '获奖证书', desc: '竞赛获奖与专业认证', link: '/certificates' },
  { icon: ChatCircle, label: 'AI问答', desc: '向我提问任何问题', link: '/ai-chat' },
]

export default function Home() {
  const [showResume, setShowResume] = useState(false)
  const [showAdminModal, setShowAdminModal] = useState(false)
  const [adminUser, setAdminUser] = useState('')
  const [adminPass, setAdminPass] = useState('')
  const [adminError, setAdminError] = useState('')
  const [adminLoading, setAdminLoading] = useState(false)
  const navigate = useNavigate()

  // 访客登录状态
  const [visitor, setVisitor] = useState<VisitorInfo | null>(null)
  const [vUsername, setVUsername] = useState('')
  const [vJob, setVJob] = useState('')
  const [vLoading, setVLoading] = useState(false)

  useEffect(() => {
    const saved = getVisitorInfo()
    if (saved) setVisitor(saved)
  }, [])

  const handleVisitorLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!vUsername.trim() && !vJob.trim()) return
    setVLoading(true)
    try {
      // 如果已有 token 则更新
      const payload: any = {}
      if (vUsername.trim()) payload.username = vUsername.trim()
      if (vJob.trim()) payload.job_position = vJob.trim()
      if (visitor?.session_token) payload.session_token = visitor.session_token

      const res = await api.post<VisitorInfo>('/visitor/login', payload)
      setVisitorInfo(res)
      setVisitor(res)
      setVUsername('')
      setVJob('')
    } catch (err: any) {
      console.error('访客登录失败', err)
    }
    setVLoading(false)
  }

  const handleLogout = () => {
    clearVisitor()
    setVisitor(null)
  }

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setAdminError('')
    setAdminLoading(true)
    try {
      const res = await api.post<{ access_token: string }>('/auth/login', { username: adminUser, password: adminPass })
      localStorage.setItem('token', res.access_token)
      navigate('/admin')
    } catch {
      setAdminError('用户名或密码错误')
    }
    setAdminLoading(false)
  }

  const handleDoubleClick = () => {
    setShowAdminModal(true)
    setAdminUser('')
    setAdminPass('')
    setAdminError('')
  }

  return (
    <div>
      <section className="max-w-6xl mx-auto px-4 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Left: Avatar + Personal Info */}
          <motion.div
            className="md:col-span-4 space-y-4"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="flex items-center gap-4">
              {/* Small avatar */}
              <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden border-2 flex-shrink-0 shadow-md"
                style={{ borderColor: 'var(--accent)' }}>
                <img src="/assets/portrait.jpg" alt="肖程远" className="w-full h-full object-cover" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">肖程远</h1>
                <span className="inline-block text-xs font-mono tracking-wider px-2.5 py-0.5 rounded-full mt-1"
                  style={{ color: 'var(--accent)', backgroundColor: 'color-mix(in srgb, var(--accent) 12%, transparent)' }}>
                  数据分析 · 数据开发 · 全栈开发
                </span>
              </div>
            </div>

            {/* Personal info */}
            <div className="p-4 rounded-xl border space-y-2.5" style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}>
              <div className="flex items-center gap-2 text-sm">
                <User size={15} style={{ color: 'var(--accent)' }} />
                <span>20岁 · 本科</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <GraduationCap size={15} style={{ color: 'var(--accent)' }} />
                <span>应急管理大学 · 数据科学与大数据技术</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <GraduationCap size={15} style={{ color: 'var(--accent)' }} />
                <span>2024.09 - 至今</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <EnvelopeSimple size={15} style={{ color: 'var(--accent)' }} />
                <span>3074783733@qq.com</span>
              </div>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              数据科学与大数据技术专业本科在读。求职数据分析、数据开发、全栈开发、Python开发、数据采集、数据清洗等岗位。
            </p>

            <div className="flex gap-2 flex-wrap">
              <Link to="/resume"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-white transition-all hover:opacity-90"
                style={{ backgroundColor: 'var(--accent)' }}>
                完整简历 <ArrowRight size={14} />
              </Link>
              <Link to="/ai-chat"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border transition-all hover:scale-[1.02]"
                style={{ borderColor: 'var(--border)', color: 'var(--text-primary)' }}>
                <ChatCircle size={14} /> 问我问题
              </Link>
            </div>
          </motion.div>

          {/* Center: Resume Preview */}
          <motion.div
            className="md:col-span-5"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="relative rounded-xl overflow-hidden border cursor-pointer group h-full flex items-center justify-center"
              style={{ borderColor: 'var(--border)', minHeight: '320px' }}
              onClick={() => setShowResume(true)}>
              <img src="/assets/resume.jpg" alt="简历预览" className="w-full h-auto object-cover" />
              <div className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="text-white text-sm font-medium bg-black/50 px-4 py-2 rounded-lg">点击查看大图</span>
              </div>
            </div>
          </motion.div>

          {/* Right: Quick Links (Vertical) + Visitor Login */}
          <motion.div
            className="md:col-span-3 space-y-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
            {/* Visitor Login Card */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.16, duration: 0.4 }}
            >
              <div className="p-4 rounded-xl border"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}>
                {visitor ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle size={16} style={{ color: '#22c55e' }} weight="fill" />
                      <span className="text-sm font-medium">已登录</span>
                    </div>
                    {visitor.username && (
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        用户：{visitor.username}
                      </p>
                    )}
                    {visitor.job_position && (
                      <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                        岗位：{visitor.job_position}
                      </p>
                    )}
                    <div className="flex gap-2 pt-1">
                      <button onClick={handleLogout}
                        className="text-xs px-3 py-1.5 rounded-lg transition-all hover:opacity-80"
                        style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                        退出
                      </button>
                      <Link to="/contact"
                        className="text-xs px-3 py-1.5 rounded-lg text-white transition-all hover:opacity-90"
                        style={{ backgroundColor: 'var(--accent)' }}>
                        去留言
                      </Link>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleVisitorLogin} className="space-y-2.5">
                    <div className="flex items-center gap-2">
                      <SignIn size={14} style={{ color: 'var(--accent)' }} />
                      <span className="text-xs font-medium" style={{ color: 'var(--text-secondary)' }}>访客登录</span>
                    </div>
                    <input value={vUsername} onChange={e => setVUsername(e.target.value)}
                      placeholder="请输入称呼，如X先生/女士"
                      className="w-full px-3 py-2 rounded-lg border text-xs"
                      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                    <input value={vJob} onChange={e => setVJob(e.target.value)}
                      placeholder="如有招聘需求，请填写岗位名称"
                      className="w-full px-3 py-2 rounded-lg border text-xs"
                      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
                    <p className="text-[10px]" style={{ color: 'var(--text-secondary)' }}>以上两项填一个即可</p>
                    <button type="submit" disabled={vLoading || (!vUsername.trim() && !vJob.trim())}
                      className="w-full py-2 rounded-lg text-xs text-white transition-all hover:opacity-90 disabled:opacity-40"
                      style={{ backgroundColor: 'var(--accent)' }}>
                      {vLoading ? '登录中...' : '进入站点'}
                    </button>
                  </form>
                )}
              </div>
            </motion.div>

            {quickLinks.map((item, i) => {
              const Icon = item.icon
              return (
                <motion.div key={item.label}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 + i * 0.06, duration: 0.4 }}>
                  <Link to={item.link}
                    className="flex items-center gap-4 p-4 rounded-xl border transition-all hover:shadow-sm"
                    style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}>
                    <div className="flex items-center justify-center w-10 h-10 rounded-xl flex-shrink-0"
                      style={{ backgroundColor: 'color-mix(in srgb, var(--accent) 10%, transparent)', color: 'var(--accent)' }}>
                      <Icon size={20} weight="duotone" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold">{item.label}</h3>
                      <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>{item.desc}</p>
                    </div>
                    <ArrowRight size={14} style={{ color: 'var(--text-secondary)' }} className="flex-shrink-0" />
                  </Link>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* Hidden admin login trigger (double-click bottom) */}
      <section className="border-t py-8 text-center select-none" style={{ borderColor: 'var(--border)' }}
        onDoubleClick={handleDoubleClick}>
        <span className="text-xs opacity-0 select-none" style={{ color: 'var(--text-secondary)' }}>
          ·
        </span>
      </section>

      {/* Admin login modal */}
      {showAdminModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4"
          onClick={() => setShowAdminModal(false)}>
          <div className="relative w-full max-w-sm p-8 rounded-2xl border shadow-xl"
            style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
            onClick={e => e.stopPropagation()}>
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3"
                style={{ backgroundColor: 'var(--accent)' }}>
                <SignIn size={20} className="text-white" weight="fill" />
              </div>
              <h2 className="text-lg font-bold">管理员登录</h2>
            </div>

            {adminError && (
              <p className="text-red-500 text-xs mb-4 p-3 rounded-lg" style={{ backgroundColor: '#ef444415' }}>
                {adminError}
              </p>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-3">
              <input value={adminUser} onChange={e => setAdminUser(e.target.value)}
                placeholder="用户名" required autoFocus
                className="w-full px-4 py-2.5 rounded-lg border text-sm"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
              <input value={adminPass} onChange={e => setAdminPass(e.target.value)}
                type="password" placeholder="密码" required
                className="w-full px-4 py-2.5 rounded-lg border text-sm"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
              <div className="flex gap-2">
                <button type="button" onClick={() => setShowAdminModal(false)}
                  className="flex-1 py-2.5 rounded-lg text-sm border transition-all hover:opacity-80"
                  style={{ borderColor: 'var(--border)' }}>
                  取消
                </button>
                <button type="submit" disabled={adminLoading}
                  className="flex-1 py-2.5 rounded-lg text-sm text-white transition-all hover:opacity-90 disabled:opacity-50"
                  style={{ backgroundColor: 'var(--accent)' }}>
                  {adminLoading ? '登录中...' : '登录'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resume full-size modal */}
      {showResume && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
          onClick={() => setShowResume(false)}>
          <div className="relative max-w-3xl w-full max-h-[90vh] overflow-auto rounded-2xl"
            onClick={e => e.stopPropagation()}>
            <img src="/assets/resume.jpg" alt="简历" className="w-full h-auto rounded-2xl shadow-2xl" />
            <button onClick={() => setShowResume(false)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center text-lg">
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
