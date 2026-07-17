import { motion } from 'motion/react'
import { EnvelopeSimple, Phone, ChatCircle, QrCode } from '@phosphor-icons/react'

const contacts = [
  { icon: EnvelopeSimple, label: '邮箱', value: '3074783733@qq.com', href: 'mailto:3074783733@qq.com' },
  { icon: Phone, label: '电话', value: '19534559071', href: 'tel:19534559071' },
]

const ease = [0.16, 1, 0.3, 1] as const

export default function Contact() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-16 md:py-20">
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
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* QQ */}
        <motion.div
          className="p-6 md:p-8 rounded-2xl border text-center"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.4, ease }}
        >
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
        </motion.div>

        {/* WeChat */}
        <motion.div
          className="p-6 md:p-8 rounded-2xl border text-center"
          style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16, duration: 0.4, ease }}
        >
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
        </motion.div>
      </div>
    </div>
  )
}
