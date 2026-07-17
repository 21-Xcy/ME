import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'motion/react'
import { CaretLeft, CaretRight, Medal } from '@phosphor-icons/react'

const certs = [
  { file: '人工智能训练师（高级）.jpg', label: '人工智能训练师（高级）' },
  { file: '2026年第五届全国大学生数据统计与分析竞赛_2.png', label: '第五届全国大学生数据统计与分析竞赛 二等奖' },
  { file: '计算机能力竞赛-Pyhton-y.png', label: '全国高校计算机能力挑战赛Python 优秀奖' },
  { file: '第二届计算机能力竞赛暨城市联赛（夏季赛）——算法编程赛道 .png', label: '第二届全国高校计算机算法设计大赛 一等奖' },
  { file: '全国大学生网络安全知识竞赛.jpg', label: '全国大学生网络安全知识竞赛 一等奖' },
  { file: '云数据库Clouder认证：SQL基础开发与应用.jpg', label: '云数据库SQL基础应用认证' },
  { file: '云数据库Clouder认证：云数据库RDS快速入门.jpg', label: '云数据库RDS认证' },
  { file: 'FCA-FineBI.jpg', label: 'FCA-FineBI认证' },
  { file: 'FCA-FineDataLink.jpg', label: 'FCA-FineDataLink认证' },
  { file: '数据基础-IBM.jpg', label: 'IBM Data Fundamentals认证' },
  { file: '高级SQL-Kaggle.png', label: '高级SQL认证' },
  { file: 'Python 用于数据科学.png', label: 'Python用于数据科学' },
  { file: '用 Python 进行数据分析.png', label: '用Python进行数据分析' },
  { file: 'SQL 与关系型数据库.png', label: 'SQL与关系型数据库' },
]

export default function Certificates() {
  const [current, setCurrent] = useState(0)
  const [fullScreen, setFullScreen] = useState(false)

  const prev = useCallback(() => setCurrent(i => (i === 0 ? certs.length - 1 : i - 1)), [])
  const next = useCallback(() => setCurrent(i => (i === certs.length - 1 ? 0 : i + 1)), [])

  useEffect(() => {
    const timer = setInterval(next, 4000)
    return () => clearInterval(timer)
  }, [next])

  return (
    <div className="relative min-h-[calc(100vh-4rem)] overflow-hidden" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* ─── Mosaic background (14 photos, 7×2 grid, no gaps) ─── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div
          className="grid grid-rows-2 grid-flow-col w-full h-full gap-0"
          style={{ transform: 'rotate(-1.5deg) scale(1.05)' }}
        >
          {certs.map((c, i) => (
            <div key={i} className="overflow-hidden">
              <img
                src={`/assets/certs/${encodeURIComponent(c.file)}`}
                alt=""
                className="w-full h-full object-cover"
                style={{
                  filter: 'brightness(0.5) saturate(1.15) contrast(1.05)',
                }}
              />
            </div>
          ))}
        </div>
        {/* Thin scrim — just enough to keep text crisp */}
        <div
          className="absolute inset-0"
          style={{ backgroundColor: 'var(--bg-primary)', opacity: 0.18 }}
        />
      </div>

      {/* ─── Header ─── */}
      <motion.div
        className="relative z-20 text-center pt-10 pb-4"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="flex items-center justify-center gap-2 mb-1.5">
          <Medal size={20} weight="duotone" style={{ color: 'var(--accent)' }} />
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">获奖证书</h1>
        </div>
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          竞赛获奖与专业认证
        </p>
      </motion.div>

      {/* ─── Horizontal Carousel (all 14 images stitched) ─── */}
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-10rem)] px-4">
        <div className="w-full max-w-2xl mx-auto">
          {/* Viewport */}
          <div
            className="relative rounded-2xl overflow-hidden border-2 shadow-xl cursor-pointer group"
            style={{
              borderColor: 'var(--accent)',
              backgroundColor: 'var(--card)',
            }}
            onClick={() => setFullScreen(true)}
          >
            {/* Strip: all images side by side, scroll by translating */}
            <div
              className="flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
              style={{ transform: `translateX(-${current * 100}%)` }}
            >
              {certs.map((c, i) => (
                <div key={c.file} className="w-full flex-shrink-0 aspect-[4/3] flex items-center justify-center bg-white">
                  <img
                    src={`/assets/certs/${encodeURIComponent(c.file)}`}
                    alt={c.label}
                    className="max-w-full max-h-full object-contain p-3"
                  />
                </div>
              ))}
            </div>

            {/* Hover hint */}
            <div className="absolute inset-0 flex items-center justify-center bg-black/15 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
              <span
                className="text-xs font-medium px-4 py-2 rounded-lg backdrop-blur-sm"
                style={{ color: 'white', backgroundColor: 'rgba(0,0,0,0.45)' }}
              >
                点击放大
              </span>
            </div>

            {/* Arrows */}
            <button
              onClick={e => { e.stopPropagation(); prev() }}
              className="absolute left-2 md:left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ backgroundColor: 'rgba(0,0,0,0.25)', color: 'white' }}
            >
              <CaretLeft size={18} />
            </button>
            <button
              onClick={e => { e.stopPropagation(); next() }}
              className="absolute right-2 md:right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ backgroundColor: 'rgba(0,0,0,0.25)', color: 'white' }}
            >
              <CaretRight size={18} />
            </button>
          </div>

          {/* Label + counter */}
          <AnimatePresence mode="wait">
            <motion.p
              key={certs[current].label}
              className="text-center text-sm font-medium mt-4"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.2 }}
            >
              {certs[current].label}
            </motion.p>
          </AnimatePresence>
          <p className="text-center text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
            {current + 1} / {certs.length}
          </p>

          {/* Dots */}
          <div className="flex justify-center gap-1.5 mt-4 flex-wrap px-4">
            {certs.map((c, i) => (
              <button
                key={c.file}
                onClick={() => setCurrent(i)}
                className="h-1.5 rounded-full transition-all duration-300"
                style={{
                  backgroundColor: i === current ? 'var(--accent)' : 'var(--border)',
                  width: i === current ? 20 : 5,
                }}
                aria-label={`第 ${i + 1} 张证书`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* ─── Fullscreen modal ─── */}
      <AnimatePresence>
        {fullScreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4"
            style={{ backgroundColor: 'rgba(0,0,0,0.85)' }}
            onClick={() => setFullScreen(false)}
          >
            <div
              className="relative max-w-4xl w-full max-h-[90vh] flex items-center justify-center overflow-hidden"
              onClick={e => e.stopPropagation()}
            >
              {/* Fullscreen horizontal strip */}
              <div
                className="flex transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
                style={{ transform: `translateX(-${current * 100}%)` }}
              >
                {certs.map((c, i) => (
                  <div key={`fs-${c.file}`} className="w-full flex-shrink-0 flex items-center justify-center max-h-[85vh] bg-black/10">
                    <img
                      src={`/assets/certs/${encodeURIComponent(c.file)}`}
                      alt={c.label}
                      className="max-w-full max-h-[85vh] object-contain"
                    />
                  </div>
                ))}
              </div>
              <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-2 pointer-events-none">
                <button
                  onClick={e => { e.stopPropagation(); prev() }}
                  className="pointer-events-auto w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105"
                  style={{ backgroundColor: 'rgba(0,0,0,0.4)', color: 'white' }}
                >
                  <CaretLeft size={20} />
                </button>
                <button
                  onClick={e => { e.stopPropagation(); next() }}
                  className="pointer-events-auto w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-105"
                  style={{ backgroundColor: 'rgba(0,0,0,0.4)', color: 'white' }}
                >
                  <CaretRight size={20} />
                </button>
              </div>
              <button
                onClick={() => setFullScreen(false)}
                className="absolute top-2 right-2 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 hover:opacity-70"
                style={{ backgroundColor: 'rgba(0,0,0,0.4)', color: 'white' }}
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M1 1L13 13M13 1L1 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
