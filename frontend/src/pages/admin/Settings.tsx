import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import { GearSix, FloppyDisk, Key, Robot, Database } from '@phosphor-icons/react'

type SiteSettings = Record<string, string>

export default function Settings() {
  const [settings, setSettings] = useState<SiteSettings>({})
  const [apiKey, setApiKey] = useState('')
  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get<SiteSettings>('/site/settings')
      .then(data => {
        setSettings(data)
        setApiKey(data.llm_api_key || '')
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await api.put('/site/settings', {
        settings: { ...settings, llm_api_key: apiKey }
      })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      alert('保存失败: ' + (err instanceof Error ? err.message : '未知错误'))
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>加载中...</div>
      </div>
    )
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <GearSix size={22} /> 系统设置
      </h1>

      <div className="max-w-2xl space-y-6">

        {/* API Configuration */}
        <div className="p-6 rounded-xl border" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 mb-4">
            <Key size={16} style={{ color: 'var(--accent)' }} />
            <h2 className="font-semibold">API 配置</h2>
          </div>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-sm font-medium">LLM API Key</label>
              <p className="text-xs mb-1.5" style={{ color: 'var(--text-secondary)' }}>
                用于AI问答的API密钥（当前使用DeepSeek API）
              </p>
              <input value={apiKey} onChange={e => setApiKey(e.target.value)}
                type="password" placeholder="sk-..."
                className="w-full mt-1 px-4 py-2.5 rounded-lg border text-sm"
                style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
            </div>
            <button type="submit" className="inline-flex items-center gap-1.5 px-6 py-2 rounded-lg text-sm text-white transition-all hover:opacity-90"
              style={{ backgroundColor: 'var(--accent)' }}>
              <FloppyDisk size={14} /> {saved ? '✓ 已保存' : '保存'}
            </button>
          </form>
        </div>

        {/* System Status */}
        <div className="p-6 rounded-xl border" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 mb-4">
            <Robot size={16} style={{ color: 'var(--accent)' }} />
            <h2 className="font-semibold">AI 问答状态</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>API密钥</span>
              <p className="font-medium">{apiKey ? '已配置 ✓' : '未配置 ✗'}</p>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>AI模型</span>
              <p className="font-medium">DeepSeek V4 Flash</p>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>知识库文件</span>
              <p className="font-medium">知识库/知识库.md ✓</p>
            </div>
            <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
              <span className="text-xs" style={{ color: 'var(--text-secondary)' }}>回答方式</span>
              <p className="font-medium">第一人称·基于知识库</p>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="p-6 rounded-xl border" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-2 mb-4">
            <Database size={16} style={{ color: 'var(--accent)' }} />
            <h2 className="font-semibold">系统信息</h2>
          </div>
          <div className="text-xs space-y-1.5" style={{ color: 'var(--text-secondary)' }}>
            <p>后端：FastAPI + SQLAlchemy + SQLite</p>
            <p>前端：React 19 + Vite 8 + Tailwind CSS 4</p>
            <p>AI：DeepSeek API (OpenAI-compatible)</p>
            <p>认证：JWT Token</p>
          </div>
        </div>
      </div>
    </div>
  )
}
