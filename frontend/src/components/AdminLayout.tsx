import { Outlet, Link, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  ChartBar,
  Files,
  ChatText,
  GearSix,
  SignOut,
  ArrowLeft,
  PencilLine,
} from '@phosphor-icons/react'

const adminLinks = [
  { path: '/admin', label: '仪表盘', icon: ChartBar },
  { path: '/admin/articles', label: '知识库管理', icon: Files },
  { path: '/admin/chat-logs', label: '问答记录', icon: ChatText },
  { path: '/admin/site-content', label: '站点内容', icon: PencilLine },
  { path: '/admin/settings', label: '设置', icon: GearSix },
]

export default function AdminLayout() {
  const { isAuthenticated, logout } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />

  return (
    <div className="min-h-screen flex flex-col md:flex-row" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <aside
        className="md:w-56 border-r p-4 flex-shrink-0"
        style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
      >
        <div className="flex items-center justify-between mb-6">
          <Link to="/admin" className="font-semibold text-sm">
            管理后台
          </Link>
          <button
            onClick={logout}
            className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg font-medium text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: '#ef4444' }}
          >
            <SignOut size={12} weight="bold" />
            退出
          </button>
        </div>

        <nav className="flex flex-col gap-1 text-sm">
          {adminLinks.map(l => {
            const Icon = l.icon
            const isActive = location.pathname === l.path
            return (
              <Link
                key={l.path}
                to={l.path}
                className="flex items-center gap-2 px-3 py-2 rounded-lg transition-all duration-200"
                style={{
                  backgroundColor: isActive ? 'var(--accent)' : 'transparent',
                  color: isActive ? 'white' : 'var(--text-primary)',
                  fontWeight: isActive ? 500 : 400,
                }}
              >
                <Icon size={15} weight={isActive ? 'fill' : 'regular'} />
                {l.label}
              </Link>
            )
          })}
        </nav>

        <Link
          to="/"
          className="inline-flex items-center gap-1 mt-6 text-xs transition-opacity hover:opacity-100"
          style={{ color: 'var(--text-secondary)' }}
        >
          <ArrowLeft size={11} />
          返回前台
        </Link>
      </aside>

      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}
