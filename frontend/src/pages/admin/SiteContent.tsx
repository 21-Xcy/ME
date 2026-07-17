import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import { FloppyDisk, ArrowCounterClockwise } from '@phosphor-icons/react'

const defaultSettings: Record<string, { label: string; type: 'text' | 'textarea' | 'image'; desc: string }> = {
  site_title: { label: '网站标题', type: 'text', desc: '浏览器标签页显示的标题' },
  site_subtitle: { label: '网站副标题', type: 'text', desc: '首页显示的副标题' },
  homepage_intro: { label: '首页简介', type: 'textarea', desc: '首页个人简介文字' },
  resume_job_intent: { label: '求职意向', type: 'text', desc: '简历页面的求职意向' },
  contact_email: { label: '邮箱', type: 'text', desc: '联系方式页面显示的邮箱' },
  contact_phone: { label: '电话', type: 'text', desc: '联系方式页面显示的电话' },
  contact_qq: { label: 'QQ', type: 'text', desc: '联系方式页面显示的QQ号' },
  contact_wechat_id: { label: '微信号', type: 'text', desc: '联系方式页面显示的微信号' },
  about_me_short: { label: '个人简介（短）', type: 'textarea', desc: '首页和简历页显示的简短自我介绍' },
}

type SiteSettings = Record<string, string>

export default function SiteContent() {
  const [settings, setSettings] = useState<SiteSettings>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    api.get<SiteSettings>('/site/settings')
      .then(data => setSettings(data))
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async () => {
    setSaving(true)
    try {
      await api.put('/site/settings', { settings })
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      alert('保存失败: ' + (err instanceof Error ? err.message : '未知错误'))
    }
    setSaving(false)
  }

  const handleReset = () => {
    if (!confirm('确定要清空所有自定义设置吗？（不会删除已保存的数据）')) return
    const empty: SiteSettings = {}
    Object.keys(defaultSettings).forEach(k => { empty[k] = '' })
    setSettings(empty)
  }

  const updateSetting = (key: string, value: string) => {
    setSettings(prev => ({ ...prev, [key]: value }))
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
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">站点内容管理</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            自定义网站前端展示的文字内容，保存后刷新前端页面即可看到变化
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm border transition-all hover:opacity-80"
            style={{ borderColor: 'var(--border)' }}>
            <ArrowCounterClockwise size={14} /> 重置
          </button>
          <button onClick={handleSave} disabled={saving}
            className="inline-flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm text-white transition-all hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent)' }}>
            <FloppyDisk size={14} weight={saved ? 'fill' : 'regular'} />
            {saved ? '已保存 ✓' : saving ? '保存中...' : '保存'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {Object.entries(defaultSettings).map(([key, config]) => {
          const value = settings[key] ?? ''
          return (
            <div key={key} className="p-5 rounded-xl border" style={{ borderColor: 'var(--border)' }}>
              <label className="block text-sm font-semibold mb-1">{config.label}</label>
              <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>{config.desc}</p>
              {config.type === 'textarea' ? (
                <textarea
                  value={value}
                  onChange={e => updateSetting(key, e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 rounded-lg border text-sm resize-y"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                  placeholder={`输入${config.label}...`}
                />
              ) : (
                <input
                  type="text"
                  value={value}
                  onChange={e => updateSetting(key, e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border text-sm"
                  style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
                  placeholder={`输入${config.label}...`}
                />
              )}
              <div className="mt-1 text-[10px] text-right font-mono" style={{ color: 'var(--text-secondary)' }}>
                {key}
              </div>
            </div>
          )
        })}
      </div>

      {/* Site Info section */}
      <div className="mt-6 p-5 rounded-xl border" style={{ borderColor: 'var(--border)' }}>
        <h2 className="text-sm font-semibold mb-3">当前站点信息</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>已配置项</span>
            <p className="font-semibold text-sm">{Object.keys(settings).length}</p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>自定义值</span>
            <p className="font-semibold text-sm">{Object.values(settings).filter(v => v).length}</p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>知识库文章</span>
            <p className="font-semibold text-sm" id="article-count">—</p>
          </div>
          <div className="p-3 rounded-lg" style={{ backgroundColor: 'var(--bg-secondary)' }}>
            <span style={{ color: 'var(--text-secondary)' }}>API状态</span>
            <p className="font-semibold text-sm" style={{ color: 'var(--accent)' }}>运行中</p>
          </div>
        </div>
      </div>
    </div>
  )
}
