export default function Resume() {
  const timeline = [
    { period: '2024.09 - 至今', title: '应用技术大学', subtitle: '数据科学与大数据技术 本科', items: ['Python机器学习', '数据采集与融合', 'R语言统计', '数据库原理', 'Linux系统'] },
    { period: '2026.05 - 2026.06', title: '量化选股与预测', subtitle: '沪深300成分股多模型集成', items: ['LightGBM/XGBoost/PyTorch', '因子挖掘与Rank IC筛选', 'Purged Walk-Forward验证', 'Docker全流程自动化'] },
    { period: '2026.05 - 2026.06', title: '全球疾病负担分析', subtitle: 'SDG 3健康目标研究', items: ['多源健康数据整合', 'Prophet时间序列预测', 'KMeans国家聚类分析'] },
    { period: '2026.04 - 2026.05', title: '电商用户行为挖掘', subtitle: '母婴数据集复购预测', items: ['用户分层与特征工程', '机器学习复购预测', '精准营销策略建议'] },
  ]

  const skills = {
    '语言': ['Python(精通)', 'SQL(熟练)', 'Java(熟练)', 'R(熟练)'],
    '数据处理': ['Pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'EDA'],
    '机器学习': ['LightGBM', 'XGBoost', 'Scikit-learn', 'Prophet'],
    '工程': ['Docker', 'Git', 'MySQL', 'Linux'],
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold tracking-tight">简历</h1>
        <button className="px-4 py-2 rounded-lg text-sm"
          style={{ backgroundColor: 'var(--accent)', color: 'white' }}
          onClick={() => window.open('/resume.pdf')}>下载 PDF</button>
      </div>

      {/* Skills */}
      <section className="mb-12 p-6 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
        <h2 className="text-lg font-semibold mb-4">技术栈</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(skills).map(([cat, items]) => (
            <div key={cat}>
              <h3 className="text-xs font-medium mb-2 uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>{cat}</h3>
              <ul className="space-y-1">
                {items.map(item => (
                  <li key={item} className="text-sm">{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Timeline */}
      <section>
        <h2 className="text-lg font-semibold mb-6">经历</h2>
        <div className="space-y-0">
          {timeline.map((item, i) => (
            <div key={i} className="flex gap-4 pb-8 relative">
              <div className="flex flex-col items-center">
                <div className="w-3 h-3 rounded-full mt-1.5" style={{ backgroundColor: 'var(--accent)' }} />
                {i < timeline.length - 1 && <div className="w-px flex-1 mt-1" style={{ backgroundColor: 'var(--text-secondary)' }} />}
              </div>
              <div className="flex-1">
                <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>{item.period}</span>
                <h3 className="font-semibold mt-1">{item.title}</h3>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{item.subtitle}</p>
                <ul className="mt-2 space-y-1">
                  {item.items.map((detail, j) => (
                    <li key={j} className="text-sm flex items-start gap-2">
                      <span style={{ color: 'var(--accent)' }}>▸</span> {detail}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
