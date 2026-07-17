import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import {
  ChartBar, CalendarBlank, Code, ArrowSquareOut, ChatCircle, Lightbulb, GitBranch,
} from '@phosphor-icons/react'

const projects = [
  {
    id: 1,
    title: '量化选股与预测系统',
    period: '2026.05 - 2026.06',
    event: '中国高校计算机大赛·人工智能挑战赛',
    tags: ['Python', 'LightGBM', 'XGBoost', 'PyTorch', 'Docker', 'Power BI'],
    background: '基于沪深300成分股历史数据，通过7模型异构集成预测未来一期收益最高的股票组合，实现从数据获取到策略优化的全流程自动化。',
    work: [
      '整合东方财富API日K线、行业分类与基本面数据，构建16大类286维量化因子',
      '行业+市值双重中性化，Rank IC筛选206个有效因子入模',
      '构建7模型异构集成（LightGBM、LambdaRank、XGBoost、MLP、BiLSTM、Bi-GRU），Ridge Stacking自动学习最优融合权重',
      'Purged Walk-Forward时序交叉验证避免前视偏差',
    ],
    outcome: '选股系统覆盖141只成分股、286维因子，实现从数据获取到模型部署的全流程自动化。时序交叉验证有效控制过拟合，提供具备一致性的选股信号。',
  },
  {
    id: 2,
    title: '全球疾病负担与SDG 3干预研究',
    period: '2026.05 - 2026.06',
    event: '中国大学生服务外包创新创业大赛',
    tags: ['Python', 'Prophet', 'KMeans', 'LightGBM', 'Pandas'],
    background: '整合IHME GBD、WHO GHO、World Bank等多源数据集，设计"描述-诊断-对比-预测"四层递进分析框架，完成全球疾病负担变迁分析。',
    work: [
      '处理5个异构数据集（203国家×20年），构建14模块自动化流水线',
      'KMeans国家聚类，Theil指数分解健康公平性，LOESS回归拟合收入-健康关系',
      'Prophet预测未来10年疾病趋势（MAPE 3.8%）',
      '设定3种发展情景+4种政策干预情景模拟分析',
    ],
    outcome: '研究显示全球传染病及母婴疾病占比超70%，中国在多项健康指标上领先全球平均水平约10年。识别出"高投入-高效益"和"高投入-低效益"两类国家。',
  },
  {
    id: 3,
    title: '电商用户购买行为挖掘',
    period: '2026.04 - 2026.05',
    event: '天池大数据竞赛',
    tags: ['Python', 'Pandas', 'Scikit-learn', 'Matplotlib'],
    background: '基于阿里电商母婴品类交易数据，通过用户分层与机器学习预测复购行为，为精准营销提供数据支持。',
    work: [
      '完成原始交易数据的清洗与预处理，系统处理缺失值、重复值和异常值',
      '从用户、商品、时间等多维度进行探索性数据分析',
      '基于母婴品类消费规律构建优化特征工程，设计用户分层体系',
      '使用机器学习分类模型预测复购行为，交叉验证验证模型泛化能力',
    ],
    outcome: '成功揭示母婴品类消费规律，复购预测模型在交叉验证中表现良好，有效识别高价值用户群，为精准营销策略提供数据支撑。',
  },
]

export default function Projects() {
  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <div className="flex items-center gap-2 mb-1">
          <ChartBar size={22} weight="duotone" style={{ color: 'var(--accent)' }} />
          <h1 className="text-3xl font-bold tracking-tight">项目经历</h1>
        </div>
        <p className="text-sm mb-10" style={{ color: 'var(--text-secondary)' }}>数据科学与机器学习实战项目</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {projects.map((p, i) => (
          <motion.div key={p.id}
            className="rounded-2xl border flex flex-col"
            style={{ borderColor: 'var(--border)', backgroundColor: 'var(--card)' }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.5 }}>
            {/* Header with number */}
            <div className="p-5 pb-3 border-b" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white flex-shrink-0"
                  style={{ backgroundColor: 'var(--accent)' }}>
                  {p.id}
                </div>
                <div className="min-w-0">
                  <h2 className="text-base font-semibold leading-tight">{p.title}</h2>
                  <span className="text-[10px] font-mono" style={{ color: 'var(--text-secondary)' }}>{p.period}</span>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded"
                style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                {p.event}
              </span>
            </div>

            <div className="p-5 space-y-4 flex-1 flex flex-col">
              {/* Background */}
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Lightbulb size={12} style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-semibold">背景</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{p.background}</p>
              </div>

              {/* Tech Stack */}
              <div>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Code size={12} style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-semibold">技术栈</span>
                </div>
                <div className="flex flex-wrap gap-1">
                  {p.tags.map(t => (
                    <span key={t} className="text-[10px] px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--text-secondary)' }}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              {/* Work Content */}
              <div className="flex-1">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <GitBranch size={12} style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-semibold">工作内容</span>
                </div>
                <div className="space-y-1">
                  {p.work.map((w, j) => (
                    <div key={j} className="flex items-start gap-1.5 text-xs">
                      <ArrowSquareOut size={10} className="mt-0.5 flex-shrink-0" style={{ color: 'var(--accent)' }} />
                      <span>{w}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Outcome */}
              <div className="pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                <div className="flex items-center gap-1.5 mb-1">
                  <ChartBar size={12} style={{ color: 'var(--accent)' }} />
                  <span className="text-xs font-semibold">项目成果</span>
                </div>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>{p.outcome}</p>
              </div>

              {/* Ask AI */}
              <Link to={`/ai-chat?q=${encodeURIComponent(`详细介绍你的项目"${p.title}"的完整过程和成果`)}`}
                className="inline-flex items-center justify-center gap-1.5 text-xs font-medium py-2 rounded-lg mt-auto transition-colors"
                style={{ backgroundColor: 'color-mix(in srgb, var(--accent) 8%, transparent)', color: 'var(--accent)' }}>
                <ChatCircle size={12} /> AI询问项目细节
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
