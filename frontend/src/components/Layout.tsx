import { Outlet, Link, useLocation } from 'react-router-dom'
import { useState } from 'react'

const navLinks = [
  { path: '/', label: '首页' },
  { path: '/resume', label: '简历' },
  { path: '/knowledge', label: '知识库' },
  { path: '/ai-chat', label: 'AI问答' },
  { path: '/projects', label: '项目' },
  { path: '/contact', label: '联系' },
]

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <nav className="sticky top-0 z-50 border-b backdrop-blur-sm"
        style={{ backgroundColor: 'color-mix(in srgb, var(--bg-primary) 90%, transparent)', borderColor: 'var(--text-secondary)' }}>
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="font-bold text-lg tracking-tight">XCY</Link>
          <div className="hidden md:flex items-center gap-6 text-sm">
            {navLinks.map(l => (
              <Link key={l.path} to={l.path}
                className={`transition-opacity hover:opacity-70 ${location.pathname === l.path ? 'opacity-100 font-medium' : 'opacity-60'}`}
                style={{ color: 'var(--text-primary)' }}>{l.label}</Link>
            ))}
            <Link to="/admin" className="ml-2 px-3 py-1 rounded-md text-xs"
              style={{ backgroundColor: 'var(--accent)', color: 'white' }}>管理</Link>
          </div>
          <button className="md:hidden text-xl" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        </div>
        {menuOpen && (
          <div className="md:hidden px-4 pb-3 flex flex-col gap-2 text-sm">
            {navLinks.map(l => (
              <Link key={l.path} to={l.path} onClick={() => setMenuOpen(false)}
                style={{ color: 'var(--text-primary)' }}>{l.label}</Link>
            ))}
          </div>
        )}
      </nav>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="py-8 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
        <p>© 2026 肖程远 · Built with React + FastAPI</p>
      </footer>
    </div>
  )
}
