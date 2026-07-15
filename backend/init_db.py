import asyncio
from database import init_db, async_session
from models import User
from auth.jwt import hash_password
from config import ADMIN_USERNAME, ADMIN_PASSWORD
from sqlalchemy import select, func


async def seed():
    await init_db()
    async with async_session() as session:
        result = await session.execute(
            select(User).where(User.username == ADMIN_USERNAME)
        )
        if not result.scalar_one_or_none():
            user = User(
                username=ADMIN_USERNAME, password_hash=hash_password(ADMIN_PASSWORD)
            )
            session.add(user)
            await session.commit()
            print(f"Admin user '{ADMIN_USERNAME}' created")
        else:
            print("Admin user already exists")

    # Seed sample articles
    from models import Article
    result = await session.execute(select(func.count(Article.id)))
    count = result.scalar()
    if count == 0:
        sample_articles = [
            Article(title="量化选股与预测系统 — 项目详解",
                    content_md="""# 量化选股与预测系统

## 项目背景
基于沪深300成分股历史数据，通过机器学习模型预测未来一期收益最高的股票组合。

## 技术栈
Python, LightGBM, XGBoost, PyTorch, Docker, Git

## 核心流程
1. 多源数据获取：API获取K线、行业、财务数据
2. 数据清洗：停复牌检测、ST剔除、Winsorize去极值
3. 因子构建：16类286维因子
4. 因子筛选：Rank IC筛选，保留206个有效因子
5. 模型集成：7模型异构集成（LightGBM, LambdaRank, XGBoost, MLP, BiLSTM, Bi-GRU）
6. 模型融合：Ridge Stacking自动学习权重
7. 验证：Purged Walk-Forward时序交叉验证
8. 优化：风险约束+仓位优化
9. 部署：Docker全流程自动化

## 成果
覆盖141只成分股、286维因子，实现因子到信号的全链路自动化实时验证。""",
                    summary="基于沪深300成分股，使用机器学习多模型集成预测股价走势",
                    category="项目", tags="量化,机器学习,Python,Docker", is_published=True),

            Article(title="全球疾病负担分析与SDG 3干预研究",
                    content_md="""# 全球疾病负担分析与SDG 3干预研究

## 数据来源
IHME GBD, WHO GHO, World Bank等多源数据集

## 分析方法
1. 处理5个异构数据集（203国家×20年）
2. 构建DTI疾病负担指数
3. KMeans国家聚类分析
4. Theil指数分解健康公平性
5. LOESS回归拟合收入-健康关系
6. Prophet预测未来10年疾病趋势

## 主要发现
- 全球传染性疾病负担占比已超70%
- 中国非传染性疾病负担领先全球平均水平约10年
- 健康公平性的70%-80%差异来自国家内部
- 识别出"高投入-高负担"矛盾型国家""",
                    summary="整合多源健康数据，分析全球疾病负担并预测未来趋势",
                    category="项目", tags="数据分析,Prophet,KMeans,健康", is_published=True),

            Article(title="电商用户购买行为挖掘",
                    content_md="""# 电商用户购买行为挖掘

## 项目目标
基于电商母婴品类交易数据，通过用户分层与机器学习预测复购行为。

## 技术栈
Python, Pandas, NumPy, Matplotlib, Seaborn, Scikit-learn

## 工作内容
1. 数据清洗：系统处理缺失值、重复值、异常值
2. 探索性分析：用户、品类、时间等多维度分析
3. 用户分层：基于用户行为聚类
4. 预测建模：机器学习复购预测
5. 策略建议：为精准营销提供数据支持""",
                    summary="基于母婴数据集，通过用户分层和机器学习预测复购行为",
                    category="项目", tags="数据分析,Python,机器学习", is_published=True),
        ]
        for article in sample_articles:
            session.add(article)
        await session.commit()
        print(f"Seeded {len(sample_articles)} sample articles")
    else:
        print(f"{count} articles already exist, skipping seed")


if __name__ == "__main__":
    asyncio.run(seed())
