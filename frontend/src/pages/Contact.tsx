export default function Contact() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-2">联系我</h1>
      <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>如有合作机会或任何问题，欢迎联系</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {[
          { icon: '📧', label: '邮箱', value: '3074783733@qq.com' },
          { icon: '📱', label: '电话', value: '19534559071' },
          { icon: '📍', label: '所在地', value: '江西' },
          { icon: '💼', label: '求职意向', value: '数据分析 / 大数据开发 / 全栈开发' },
        ].map(item => (
          <div key={item.label} className="p-4 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
            <div className="flex items-center gap-3">
              <span className="text-2xl">{item.icon}</span>
              <div>
                <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{item.label}</div>
                <div className="font-medium">{item.value}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-6 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
        <h2 className="text-lg font-semibold mb-4">📬 留言</h2>
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); alert('留言功能将在后续版本中开放'); }}>
          <div>
            <label className="text-sm font-medium">你的邮箱</label>
            <input type="email" className="w-full mt-1 px-4 py-2 rounded-lg border text-sm"
              style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
              placeholder="your@email.com" />
          </div>
          <div>
            <label className="text-sm font-medium">留言</label>
            <textarea rows={4} className="w-full mt-1 px-4 py-2 rounded-lg border text-sm resize-none"
              style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
              placeholder="写下你想说的话..." />
          </div>
          <button type="submit" className="px-6 py-2 rounded-lg text-sm text-white"
            style={{ backgroundColor: 'var(--accent)' }}>发送</button>
        </form>
      </div>
    </div>
  )
}
