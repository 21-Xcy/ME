import { Outlet, Link, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const adminLinks = [
  { path: '/admin', label: '📊 仪表盘' },
  { path: '/admin/articles', label: '📝 知识库管理' },
  { path: '/admin/chat-logs', label: '💬 问答记录' },
  { path: '/admin/settings', label: '⚙️ 设置' },
]

export default function AdminLayout() {
  const { isAuthenticated, logout } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="md:w-56 border-r p-4" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--text-secondary)' }}>
        <div className="flex items-center justify-between mb-6">
          <Link to="/admin" className="font-bold">管理后台</Link>
          <button onClick={logout} className="text-xs px-2 py-1 rounded"
            style={{ backgroundColor: '#ef4444', color: 'white' }}>退出</button>
        </div>
        <nav className="flex flex-col gap-1 text-sm">
          {adminLinks.map(l => (
            <Link key={l.path} to={l.path}
              className={`px-3 py-2 rounded-md transition ${location.pathname === l.path ? 'font-medium' : 'opacity-60 hover:opacity-100'}`}
              style={{ backgroundColor: location.pathname === l.path ? 'var(--accent)' : 'transparent', color: location.pathname === l.path ? 'white' : 'var(--text-primary)' }}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link to="/" className="block mt-6 text-xs opacity-50 hover:opacity-100">← 返回前台</Link>
      </aside>
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}
