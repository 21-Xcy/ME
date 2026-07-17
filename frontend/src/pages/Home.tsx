import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { ArrowRight, FileText, ChatCircle, Medal, ProjectorScreen, EnvelopeSimple, GraduationCap, User } from '@phosphor-icons/react'

const quickLinks = [
  { icon: FileText, label: '简历', desc: '查看我的完整简历', link: '/resume' },
  { icon: ProjectorScreen, label: '项目经历', desc: '数据科学实战项目', link: '/projects' },
  { icon: Medal, label: '获奖证书', desc: '竞赛获奖与专业认证', link: '/certificates' },
  { icon: ChatCircle, label: 'AI问答', desc: '向我提问任何问题', link: '/ai-chat' },
]

export default function Home() {
  const [showResume, setShowResume] = useState(false)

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

          {/* Right: Quick Links (Vertical) */}
          <motion.div
            className="md:col-span-3 space-y-3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
          >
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

      {/* Admin login */}
      <section className="border-t py-8 text-center" style={{ borderColor: 'var(--border)' }}>
        <Link to="/admin/login" className="text-xs opacity-40 hover:opacity-80 transition-opacity"
          style={{ color: 'var(--text-secondary)' }}>
          管理员登录
        </Link>
      </section>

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
