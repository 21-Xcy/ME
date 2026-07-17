import { Outlet, Link, useLocation } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence, useScroll } from 'motion/react'
import { List, X, Sun, Moon } from '@phosphor-icons/react'

const navLinks = [
  { path: '/', label: '首页' },
  { path: '/resume', label: '简历' },
  { path: '/projects', label: '项目经历' },
  { path: '/certificates', label: '获奖证书' },
  { path: '/ai-chat', label: 'AI问答' },
  { path: '/contact', label: '联系方式' },
]

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [dark, setDark] = useState(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('theme')
      if (stored) return stored === 'dark'
      return window.matchMedia('(prefers-color-scheme: dark)').matches
    }
    return false
  })
  const location = useLocation()
  const navRef = useRef<HTMLElement>(null)
  const { scrollY } = useScroll()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark)
    localStorage.setItem('theme', dark ? 'dark' : 'light')
  }, [dark])

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const unsubscribe = scrollY.on('change', y => {
      setScrolled(y > 12)
    })
    return () => unsubscribe()
  }, [scrollY])

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <nav
        ref={navRef}
        className="sticky top-0 z-50 transition-shadow duration-300"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--bg-primary) 88%, transparent)',
          borderBottom: scrolled ? '1px solid var(--border)' : '1px solid transparent',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          boxShadow: scrolled ? '0 1px 3px rgba(0,0,0,0.04)' : 'none',
        }}
      >
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link
            to="/"
            className="text-base font-semibold tracking-tight transition-opacity hover:opacity-70"
            style={{ color: 'var(--text-primary)' }}
          >
            肖程远
          </Link>

          <div className="hidden md:flex items-center gap-0.5">
            {navLinks.map(l => {
              const isActive = location.pathname === l.path
              return (
                <Link
                  key={l.path}
                  to={l.path}
                  className="relative px-3 py-1.5 text-sm rounded-lg transition-all duration-200"
                  style={{
                    color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                    fontWeight: isActive ? 500 : 400,
                  }}
                >
                  {l.label}
                  {isActive && (
                    <span
                      className="absolute inset-x-2 -bottom-0.5 h-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                  )}
                </Link>
              )
            })}
            <button
              onClick={() => setDark(!dark)}
              className="ml-2 p-2 rounded-lg transition-all duration-200 hover:scale-105 active:scale-95"
              style={{ color: 'var(--text-secondary)' }}
              aria-label={dark ? '切换亮色' : '切换暗色'}
            >
              {dark ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          <div className="md:hidden flex items-center gap-1">
            <button
              onClick={() => setDark(!dark)}
              className="p-2 rounded-lg transition-all duration-200 active:scale-95"
              style={{ color: 'var(--text-secondary)' }}
              aria-label={dark ? '切换亮色' : '切换暗色'}
            >
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-2 rounded-lg transition-all duration-200"
              style={{ color: 'var(--text-primary)' }}
              aria-label={menuOpen ? '关闭菜单' : '打开菜单'}
            >
              {menuOpen ? <X size={20} /> : <List size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="md:hidden overflow-hidden"
              style={{ borderTop: '1px solid var(--border)' }}
            >
              <div className="px-4 pb-4 pt-2 space-y-0.5">
                {navLinks.map((l, i) => {
                  const isActive = location.pathname === l.path
                  return (
                    <Link
                      key={l.path}
                      to={l.path}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200"
                      style={{
                        color: isActive ? 'var(--accent)' : 'var(--text-primary)',
                        backgroundColor: isActive ? 'var(--accent-light)' : 'transparent',
                        fontWeight: isActive ? 500 : 400,
                      }}
                    >
                      <span
                        className="w-1 h-1 rounded-full transition-all duration-200"
                        style={{
                          backgroundColor: isActive ? 'var(--accent)' : 'transparent',
                          width: isActive ? 6 : 4,
                          height: isActive ? 6 : 4,
                        }}
                      />
                      {l.label}
                    </Link>
                  )
                })}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer
        className="py-10 text-center"
        style={{ borderTop: '1px solid var(--border)' }}
      >
        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
          &copy; {new Date().getFullYear()} 肖程远
        </p>
        <p className="text-[10px] mt-1.5" style={{ color: 'var(--text-secondary)', opacity: 0.5 }}>
          数据科学与大数据技术 · 应急管理大学
        </p>
      </footer>
    </div>
  )
}
