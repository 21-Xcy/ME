import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { ArrowLeft } from '@phosphor-icons/react'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await login(username, password)
      navigate('/admin')
    } catch {
      setError('用户名或密码错误')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <div className="w-full max-w-sm">
        <Link to="/"
          className="inline-flex items-center gap-1 text-xs mb-4 ml-2 transition-opacity hover:opacity-70"
          style={{ color: 'var(--text-secondary)' }}>
          <ArrowLeft size={12} /> 返回首页
        </Link>
        <form onSubmit={handleSubmit} className="w-full p-8 rounded-xl border"
          style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--text-secondary)' }}>
          <h1 className="text-2xl font-bold mb-6 text-center">管理员登录</h1>
          {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
          <div className="space-y-4">
            <input value={username} onChange={e => setUsername(e.target.value)}
              placeholder="用户名" required
              className="w-full px-4 py-2 rounded-lg border text-sm"
              style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
            <input value={password} onChange={e => setPassword(e.target.value)}
              type="password" placeholder="密码" required
              className="w-full px-4 py-2 rounded-lg border text-sm"
              style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
            <button type="submit" className="w-full py-2 rounded-lg text-sm text-white"
              style={{ backgroundColor: 'var(--accent)' }}>登录</button>
          </div>
        </form>
      </div>
    </div>
  )
}
