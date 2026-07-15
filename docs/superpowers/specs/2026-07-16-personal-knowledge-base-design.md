# 个人知识库网站 — 架构设计文档

## 概述
个人简历作品网站，内置 AI 问答系统，访客可浏览简历/知识库并提问获得答案。前后端分离架构，Python FastAPI + React。

## 目标岗位
数据分析 | 大数据开发 | 爬虫 | 全栈开发

## 技术栈
| 层 | 技术 |
|---|---|
| 前端 | React 18 + Vite + TypeScript + Tailwind CSS |
| 路由 | React Router v6 |
| 后端 | Python FastAPI + SQLAlchemy |
| 数据库 | SQLite |
| AI | Claude API (直接调用, SSE 流式) |
| 认证 | JWT (管理员端) |
| 爬虫 | Python requests/BeautifulSoup (加分模块) |

## 页面结构
### 访客端
1. **首页** — Hero + 快速入口 + 最新文章 + 数据统计
2. **简历** — 时间线布局 + PDF 下载
3. **知识库** — 分类/标签/搜索浏览
4. **AI 问答** — 对话式 + 流式 + 知识库引用
5. **项目展示** — 项目详情页
6. **联系我** — 联系方式 + 留言

### 管理端 (需 JWT 认证)
1. **仪表盘** — 访客统计 + 热门问题
2. **知识库管理** — 文章 CRUD + Markdown 编辑器
3. **问答记录** — 历史查询
4. **设置** — API Key / 个人信息 / 密码

## AI 问答流程
1. 用户输入问题
2. 后端搜索 SQLite 知识库 (LIKE 全文检索)
3. 将检索结果 + 用户问题 拼入 Prompt
4. 调用 Claude API (stream=True) → SSE 返回前端
5. 前端逐 chunk 渲染

## 数据表设计
- users (id, username, password_hash)
- articles (id, title, content_md, summary, tags, category, created_at, updated_at, is_published)
- messages (id, session_id, question, answer, created_at)
- visitors (id, ip, user_agent, visit_time, page)

## 部署
- 前端 → Vercel
- 后端 → Docker / VPS

## 风格
简约干净 · 蓝白灰色系 · 卡片式 · 响应式 · 明暗模式
