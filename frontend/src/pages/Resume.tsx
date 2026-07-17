import { useState } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  DownloadSimple, GraduationCap, Code, ChartBar, Medal,
  Check, Database, GitBranch, TerminalWindow, ChatCircle,
  Briefcase, Student, Certificate, ArrowRight,
} from '@phosphor-icons/react'

const info = {
  name: '肖程远',
  age: '20岁',
  school: '应急管理大学',
  major: '数据科学与大数据技术',
  period: '2024.09 - 至今',
  phone: '19534559071',
  email: '3074783733@qq.com',
}

const jobIntent = '数据分析 / 数据开发 / 全栈开发 / Python开发 / 数据采集 / 数据清洗'

const skills: Record<string, { icon: React.ElementType; items: string[]; color: string }> = {
  '编程语言': { icon: TerminalWindow, items: ['Python(精通)', 'SQL(熟练)', 'Java(熟练)', 'R(熟练)'], color: '#2563eb' },
  '数据处理': { icon: Database, items: ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'EDA'], color: '#059669' },
  '机器学习': { icon: Code, items: ['LightGBM', 'XGBoost', 'Scikit-learn', 'Prophet'], color: '#d97706' },
  '工程工具': { icon: GitBranch, items: ['Docker', 'Git', 'MySQL', 'Linux'], color: '#7c3aed' },
}

const projectSummaries = [
  { title: '量化选股与预测系统', period: '2026.05-2026.06', tags: ['Python', 'LightGBM', 'XGBoost', 'PyTorch'] },
  { title: '全球疾病负担与SDG 3干预研究', period: '2026.05-2026.06', tags: ['Python', 'Prophet', 'KMeans', 'LightGBM'] },
  { title: '电商用户购买行为挖掘', period: '2026.04-2026.05', tags: ['Python', 'Pandas', 'Scikit-learn'] },
]

const certificates = [
  '人工智能训练师（高级）', 'SQL基础应用认证', '云数据库RDS认证',
  'FCA-FineBI认证', 'FCA-FineDataLink认证', 'IBM Data Fundamentals',
]

const awards = [
  '第二届全国高校计算机算法设计大赛 一等奖',
  '第五届全国大学生数据统计与分析竞赛 二等奖',
  '全国高校计算机能力挑战赛Python 优秀奖',
  '全国大学生网络安全知识竞赛 一等奖',
]

const ease = [0.16, 1, 0.3, 1] as const

export default function Resume() {
  const [showChat, setShowChat] = useState(false)
  const [showResume, setShowResume] = useState(false)

  return (
    <div className="max-w-6xl mx-auto px-4 py-16 md:py-20">
      {/* Header */}
      <motion.div
        className="flex items-end justify-between mb-10"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease }}
      >
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-1">简历</h1>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            教育背景 · 项目经历 · 技术栈
          </p>
        </div>
        <button
          onClick={() => window.open('/assets/resume.jpg')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white transition-all duration-200 hover:opacity-90 active:scale-[0.97] flex-shrink-0"
          style={{ backgroundColor: 'var(--accent)' }}
        >
          <DownloadSimple size={15} /> 下载 PDF
        </button>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* ─── Main content ─── */}
        <div className="md:col-span-8 space-y-6">

          {/* 1. Basic Info */}
          <SectionCard title="基本信息" icon={GraduationCap} index={0}>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>姓名</span>
                <p className="font-medium">{info.name}</p>
              </div>
              <div>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>年龄</span>
                <p className="font-medium">{info.age}</p>
              </div>
              <div>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>学历</span>
                <p className="font-medium">本科</p>
              </div>
              <div>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>学校</span>
                <p className="font-medium">{info.school}</p>
              </div>
              <div>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>专业</span>
                <p className="font-medium">{info.major}</p>
              </div>
              <div>
                <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>邮箱</span>
                <p className="font-medium">{info.email}</p>
              </div>
            </div>
          </SectionCard>

          {/* 2. Job Intent — different treatment, no border */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease }}
            className="p-5 rounded-2xl"
            style={{ backgroundColor: 'var(--accent-light)' }}
          >
            <div className="flex items-center gap-2 mb-3">
              <Briefcase size={15} style={{ color: 'var(--accent)' }} />
              <h2 className="text-sm font-semibold" style={{ color: 'var(--accent)' }}>求职意向</h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {jobIntent.split(' / ').map(j => (
                <span
                  key={j}
                  className="text-xs px-3 py-1.5 rounded-lg font-medium"
                  style={{ backgroundColor: 'white', color: 'var(--accent)' }}
                >
                  {j}
                </span>
              ))}
            </div>
          </motion.div>

          {/* 3. Education */}
          <SectionCard title="教育经历" icon={Student} index={1}>
            <div className="flex items-start gap-4">
              <div className="flex flex-col items-center gap-1">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: 'var(--accent)' }} />
                <div className="w-px flex-1" style={{ backgroundColor: 'var(--border)' }} />
              </div>
              <div className="pb-2">
                <h3 className="font-semibold text-sm">{info.school}</h3>
                <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                  {info.major} · 本科 | {info.period}
                </p>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {['Python', '机器学习', '数据采集与融合', 'R语言与统计', '数据库原理', '面向对象程序设计(JAVA)', 'Linux系统', '大数据治理与安全', '数据结构', '操作系统', '离散数学', '线性代数'].map(c => (
                    <span
                      key={c}
                      className="text-[10px] px-2 py-0.5 rounded"
                      style={{ backgroundColor: 'var(--bg-secondary)' }}
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </SectionCard>

          {/* 4. Core Skills */}
          <SectionCard title="核心技能" icon={Code} index={2}>
            <div className="grid grid-cols-2 gap-5">
              {Object.entries(skills).map(([cat, { icon: Icon, items, color }]) => (
                <div key={cat}>
                  <div className="flex items-center gap-1.5 mb-2.5">
                    <Icon size={13} style={{ color }} />
                    <span
                      className="text-xs uppercase tracking-wider font-medium"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {cat}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {items.map(item => (
                      <span
                        key={item}
                        className="text-xs px-2.5 py-1 rounded-md"
                        style={{ backgroundColor: 'var(--bg-secondary)' }}
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* 5. Project Experience */}
          <SectionCard title="项目经历" icon={ChartBar} index={3}>
            <div className="space-y-3">
              {projectSummaries.map((p, i) => (
                <div
                  key={i}
                  className="flex gap-3 p-3.5 rounded-xl items-start"
                  style={{ backgroundColor: 'var(--bg-secondary)' }}
                >
                  <div
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white flex-shrink-0 mt-0.5"
                    style={{ backgroundColor: 'var(--accent)' }}
                  >
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold">{p.title}</h3>
                      <span className="text-[10px] font-mono flex-shrink-0" style={{ color: 'var(--text-secondary)' }}>
                        {p.period}
                      </span>
                    </div>
                    <div className="flex gap-1 mt-1 flex-wrap">
                      {p.tags.map(t => (
                        <span key={t} className="text-[10px] px-1.5 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-primary)' }}>
                          {t}
                        </span>
                      ))}
                    </div>
                    <Link
                      to="/projects"
                      className="inline-flex items-center gap-1 text-xs mt-1.5 font-medium transition-all duration-200 hover:gap-1.5"
                      style={{ color: 'var(--accent)' }}
                    >
                      查看详情 <ArrowRight size={10} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          {/* 6. Awards & Certificates — side by side */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Awards */}
              <div className="p-5 rounded-2xl border" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <Medal size={15} style={{ color: 'var(--accent)' }} />
                  <h2 className="text-sm font-semibold">获奖情况</h2>
                </div>
                <ul className="space-y-2.5">
                  {awards.map(a => (
                    <li key={a} className="flex items-start gap-2 text-sm">
                      <Check size={12} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
                      <span>{a}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Certificates */}
              <div className="p-5 rounded-2xl border" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-2 mb-3">
                  <Certificate size={15} style={{ color: 'var(--accent)' }} />
                  <h2 className="text-sm font-semibold">专业证书</h2>
                </div>
                <ul className="space-y-2.5">
                  {certificates.map(c => (
                    <li key={c} className="flex items-start gap-2 text-sm">
                      <Check size={12} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        </div>

        {/* ─── Right sidebar ─── */}
        <motion.div
          className="md:col-span-4 md:sticky md:top-24 self-start"
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1, ease }}
        >
          <div
            className="rounded-2xl overflow-hidden border transition-all duration-300 hover:shadow-md cursor-pointer"
            style={{ borderColor: 'var(--border)' }}
            onClick={() => setShowResume(true)}
          >
            <img src="/assets/resume.jpg" alt="肖程远简历" className="w-full h-auto" />
          </div>
          <p className="text-xs text-center mt-2.5" style={{ color: 'var(--text-secondary)' }}>
            点击图片查看大图
          </p>
        </motion.div>
      </div>

      {/* ─── Resume Fullscreen Modal ─── */}
      {showResume && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowResume(false)}
        >
          <div className="relative max-w-3xl w-full max-h-[90vh] overflow-auto rounded-2xl shadow-2xl"
            onClick={e => e.stopPropagation()}>
            <img src="/assets/resume.jpg" alt="简历" className="w-full h-auto rounded-2xl" />
            <button
              onClick={() => setShowResume(false)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center text-sm transition-opacity hover:opacity-70"
              style={{ backgroundColor: 'rgba(0,0,0,0.5)', color: 'white' }}
            >
              <span className="sr-only">关闭</span>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* ─── AI Chat Floating Button ─── */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
        {showChat && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="p-4 rounded-2xl shadow-lg border w-72"
            style={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)' }}
          >
            <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>
              想了解我的哪段经历？点击提问：
            </p>
            <div className="space-y-1.5">
              {['介绍一下你的量化选股项目', '你用过哪些机器学习模型', '你的技术栈有哪些'].map(q => (
                <Link
                  key={q}
                  to={`/ai-chat?q=${encodeURIComponent(q)}`}
                  className="block text-xs px-3 py-2 rounded-lg transition-colors hover:opacity-70"
                  style={{ backgroundColor: 'var(--bg-secondary)' }}
                >
                  {q}
                </Link>
              ))}
            </div>
          </motion.div>
        )}
        <button
          onClick={() => setShowChat(!showChat)}
          className="w-11 h-11 rounded-full shadow-lg flex items-center justify-center text-white transition-all duration-200 hover:scale-105 active:scale-95"
          style={{ backgroundColor: 'var(--accent)' }}
          aria-label="AI提问"
        >
          <ChatCircle size={20} weight="fill" />
        </button>
      </div>
    </div>
  )
}

/* ─── Reusable Section Card ─── */
function SectionCard({
  title,
  icon: Icon,
  index,
  children,
}: {
  title: string
  icon: React.ElementType
  index: number
  children: React.ReactNode
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05, ease }}
      className="p-5 rounded-2xl border"
      style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
    >
      <div className="flex items-center gap-2 mb-4">
        <Icon size={15} style={{ color: 'var(--accent)' }} />
        <h2 className="text-sm font-semibold">{title}</h2>
      </div>
      {children}
    </motion.div>
  )
}
