import { useState } from 'react'
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  ChartBar, Files, ChatText, GearSix, SignOut, ArrowLeft,
  List, X, Users,
} from '@phosphor-icons/react'

const adminLinks = [
  { path: '/admin', label: '仪表盘', icon: ChartBar },
  { path: '/admin/articles', label: '知识库管理', icon: Files },
  { path: '/admin/chat-logs', label: '问答记录', icon: ChatText },
  { path: '/admin/users', label: '用户管理', icon: Users },
  { path: '/admin/settings', label: '系统设置', icon: GearSix },
]

export default function AdminLayout() {
  const { isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />

  const isActive = (path: string) => {
    if (path === '/admin') return location.pathname === '/admin'
    return location.pathname.startsWith(path)
  }

  return (
    <div className="min-h-screen flex" style={{ backgroundColor: 'var(--bg-primary)' }}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed md:sticky top-0 left-0 z-40 h-screen w-56
        border-r p-4 flex-shrink-0 transition-transform duration-200 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `} style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)' }}>
        <div className="flex items-center justify-between mb-6">
          <Link to="/admin" className="font-semibold text-sm">✦ 管理后台</Link>
          <button onClick={() => setSidebarOpen(false)} className="md:hidden p-1 rounded hover:opacity-70">
            <X size={16} />
          </button>
        </div>

        <nav className="flex flex-col gap-1 text-sm">
          {adminLinks.map(l => {
            const Icon = l.icon
            const active = isActive(l.path)
            return (
              <Link key={l.path} to={l.path} onClick={() => setSidebarOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-all duration-200"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'transparent',
                  color: active ? 'white' : 'var(--text-primary)',
                  fontWeight: active ? 500 : 400,
                }}>
                <Icon size={16} weight={active ? 'fill' : 'regular'} />
                {l.label}
              </Link>
            )
          })}
        </nav>

        <div className="absolute bottom-4 left-4 right-4 space-y-1.5">
          <Link to="/"
            className="flex items-center gap-1.5 text-xs px-3 py-2 rounded-lg transition-colors hover:opacity-80 w-full"
            style={{ color: 'var(--text-secondary)' }}>
            <ArrowLeft size={11} /> 返回前台
          </Link>
          <button onClick={logout}
            className="flex items-center gap-1.5 w-full text-xs px-3 py-2 rounded-lg text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#ef4444' }}>
            <SignOut size={12} weight="bold" /> 退出登录
          </button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 min-w-0">
        <div className="md:hidden flex items-center gap-3 px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <button onClick={() => setSidebarOpen(true)} className="p-1 rounded hover:opacity-70">
            <List size={20} />
          </button>
          <span className="text-sm font-semibold">✦ 管理后台</span>
        </div>
        <div className="p-4 md:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
