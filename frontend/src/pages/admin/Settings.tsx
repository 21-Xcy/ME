import { useState } from 'react'

export default function Settings() {
  const [apiKey, setApiKey] = useState('')
  const [saved, setSaved] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">⚙️ 设置</h1>
      <div className="max-w-lg space-y-6">
        <div className="p-6 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
          <h2 className="font-semibold mb-4">Claude API 配置</h2>
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="text-sm">API Key</label>
              <input value={apiKey} onChange={e => setApiKey(e.target.value)}
                type="password" placeholder="sk-ant-..."
                className="w-full mt-1 px-4 py-2 rounded-lg border text-sm"
                style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
            </div>
            <button type="submit" className="px-6 py-2 rounded-lg text-sm text-white"
              style={{ backgroundColor: 'var(--accent)' }}>
              {saved ? '✓ 已保存' : '保存'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
