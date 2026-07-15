export default function Projects() {
  const projects = [
    {
      title: '量化选股与预测系统',
      period: '2026.05 - 2026.06',
      tags: ['Python', 'LightGBM', 'XGBoost', 'PyTorch', 'Docker'],
      description: '基于沪深300成分股历史数据，通过机器学习模型预测未来一期收益最高的股票组合（不超过5只，累计权重不超1%），实现从数据获取到策略优化的全流程自动化。',
      highlights: [
        '多源数据获取：API获取K线、行业、财务数据，清洗后构建286维因子',
        'Rank IC筛选206个有效因子，构建7模型异构集成（LightGBM, LambdaRank, XGBoost, MLP, BiLSTM, Bi-GRU）',
        'Ridge Stacking自动学习权重融合，Purged Walk-Forward时序交叉验证',
        'Docker实现全流程自动化'
      ]
    },
    {
      title: '全球疾病负担分析与SDG 3干预研究',
      period: '2026.05 - 2026.06',
      tags: ['Python', 'Prophet', 'KMeans', 'LightGBM'],
      description: '整合IHME GBD、WHO GHO、World Bank等多源数据集，完成全球疾病负担变迁分析，预测SDG 3健康目标进展。',
      highlights: [
        '处理5个异构数据集（203国家×20年），设计"描述-诊断-对比-预测"递进分析框架',
        '构建DTI疾病负担指数，KMeans国家聚类，Theil指数分解健康公平性',
        'LOESS回归拟合收入-健康关系，Prophet预测10年疾病趋势（MAPE 3.8%）',
        '设定3种发展情景+4种政策干预情景'
      ]
    },
    {
      title: '电商用户购买行为挖掘',
      period: '2026.04 - 2026.05',
      tags: ['Python', 'Pandas', 'Scikit-learn', 'Matplotlib'],
      description: '基于电商母婴品类交易数据，通过用户分层与机器学习预测复购行为，为精准营销提供数据支持。',
      highlights: [
        '数据清洗与探索性分析，系统处理缺失值、重复值、异常值',
        '用户分层，构建复购预测模型',
        '模型在交叉验证中表现良好，有效识别高价值用户群体'
      ]
    }
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-2">项目</h1>
      <p className="text-sm mb-8" style={{ color: 'var(--text-secondary)' }}>数据科学与机器学习实战项目</p>

      <div className="space-y-6">
        {projects.map((p, i) => (
          <div key={i} className="p-6 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
            <div className="flex items-start justify-between mb-2">
              <h2 className="text-xl font-semibold">{p.title}</h2>
              <span className="text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>{p.period}</span>
            </div>
            <div className="flex gap-2 mb-3 flex-wrap">
              {p.tags.map(t => (
                <span key={t} className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-secondary)' }}>{t}</span>
              ))}
            </div>
            <p className="text-sm mb-3" style={{ color: 'var(--text-secondary)' }}>{p.description}</p>
            <ul className="space-y-1">
              {p.highlights.map((h, j) => (
                <li key={j} className="text-sm flex items-start gap-2">
                  <span style={{ color: 'var(--accent)' }}>▸</span> {h}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
