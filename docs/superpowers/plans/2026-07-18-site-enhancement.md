# 个人网站功能增强实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 添加访客登录、联系方式页面留言板、隐藏管理员入口、管理员用户管理功能

**Architecture:** 后端新增 VisitorUser/VisitorMessage 模型及 REST API，前端无密码登录（localStorage sessionToken），管理员后台新增用户管理页面

**Tech Stack:** FastAPI + SQLAlchemy + React 19 + Vite

---

### 数据流总览

```
[访客] → 首页填写用户名/岗位 → POST /api/visitor/login → 返回 sessionToken
     → localStorage 存储 {sessionToken, username, jobPosition}
     → 联系方式页预填 → POST /api/visitor/messages → 留言板展示
[管理员] → 后台用户管理 → GET /api/admin/visitors → 查看用户详情
     → 查看对话记录 → 编辑留言 → 添加回复
```

### 修改文件清单

| 文件 | 操作 | 说明 |
|------|------|------|
| backend/models.py | 修改 | 添加 VisitorUser, VisitorMessage 模型 |
| backend/schemas.py | 修改 | 添加访客/留言相关 Schema |
| backend/database.py | 修改 | 导入新模型 |
| backend/routers/visitor_router.py | 创建 | 访客登录/留言 API |
| backend/routers/admin_router.py | 修改 | 添加用户管理接口 |
| backend/main.py | 修改 | 注册 visitor_router |
| frontend/src/types/index.ts | 修改 | 添加前端类型 |
| frontend/src/api/client.ts | 修改 | 添加访客 token 支持 |
| frontend/src/pages/Home.tsx | 修改 | 隐藏管理员登录 + 添加上方登录 |
| frontend/src/pages/Contact.tsx | 修改 | 底部登录 + 留言板 |
| frontend/src/pages/admin/ChatLogs.tsx | 修改 | 添加刷新按钮 |
| frontend/src/pages/admin/UsersManage.tsx | 创建 | 用户管理页面 |
| frontend/src/components/AdminLayout.tsx | 修改 | 侧边栏添加用户管理入口 |

---

### Task 1: 后端数据模型

**Files:**
- Modify: `backend/models.py` — 添加 VisitorUser, VisitorMessage
- Modify: `backend/database.py` — 确保 init_db 导入新模型

- [ ] **Step 1: 在 models.py 中添加新模型**

在 `models.py` 文件末尾添加：

```python
class VisitorUser(Base):
    """访客用户（无需密码的公开登录）"""
    __tablename__ = "visitor_users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), nullable=True)
    job_position = Column(String(100), nullable=True)
    contact = Column(String(200), nullable=True)
    session_token = Column(String(100), unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class VisitorMessage(Base):
    """访客留言"""
    __tablename__ = "visitor_messages"
    id = Column(Integer, primary_key=True, index=True)
    visitor_id = Column(Integer, nullable=False)
    username = Column(String(50), nullable=True)
    message = Column(Text)
    admin_reply = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
```

修改 `database.py` 中 `init_db` 函数，确保导入新模型：

```python
async def init_db():
    async with engine.begin() as conn:
        from models import User, Article, Message, Visitor, SiteSetting, VisitorUser, VisitorMessage
        await conn.run_sync(Base.metadata.create_all)
```

- [ ] **Step 2: 在 schemas.py 中添加新 Schema**

```python
class VisitorLoginRequest(BaseModel):
    username: Optional[str] = None
    job_position: Optional[str] = None
    contact: Optional[str] = None
    session_token: Optional[str] = None  # 更新时使用


class VisitorLoginResponse(BaseModel):
    session_token: str
    username: Optional[str] = None
    job_position: Optional[str] = None
    contact: Optional[str] = None
    id: int


class VisitorMessageCreate(BaseModel):
    message: str
    session_token: str


class VisitorMessageResponse(BaseModel):
    id: int
    visitor_id: int
    username: Optional[str] = None
    message: str
    admin_reply: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class VisitorMessageUpdate(BaseModel):
    message: Optional[str] = None


class AdminReplyUpdate(BaseModel):
    admin_reply: str


class AdminVisitorResponse(BaseModel):
    id: int
    username: Optional[str] = None
    job_position: Optional[str] = None
    contact: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class AdminVisitorDetail(BaseModel):
    id: int
    username: Optional[str] = None
    job_position: Optional[str] = None
    contact: Optional[str] = None
    created_at: datetime
    chat_logs: List[dict] = []
    messages: List[VisitorMessageResponse] = []

    class Config:
        from_attributes = True
```

---

### Task 2: 后端访客路由

**Files:**
- Create: `backend/routers/visitor_router.py`

- [ ] **Step 1: 创建 visitor_router.py**

```python
import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from database import get_db
from models import VisitorUser, VisitorMessage, Message as ChatMessage
from schemas import (
    VisitorLoginRequest, VisitorLoginResponse,
    VisitorMessageCreate, VisitorMessageResponse,
    VisitorMessageUpdate, AdminReplyUpdate,
)

router = APIRouter(prefix="/api/visitor", tags=["visitor"])


@router.post("/login", response_model=VisitorLoginResponse)
async def visitor_login(req: VisitorLoginRequest, db: AsyncSession = Depends(get_db)):
    """访客登录：创建新访客记录或更新已有"""
    if not req.username and not req.job_position:
        raise HTTPException(status_code=400, detail="用户名和招聘岗位至少填一个")

    # 如果提供了 session_token 且找到记录，则更新
    if req.session_token:
        result = await db.execute(
            select(VisitorUser).where(VisitorUser.session_token == req.session_token)
        )
        visitor = result.scalar_one_or_none()
        if visitor:
            if req.username:
                visitor.username = req.username
            if req.job_position:
                visitor.job_position = req.job_position
            if req.contact is not None:
                visitor.contact = req.contact
            await db.commit()
            await db.refresh(visitor)
            return VisitorLoginResponse(
                session_token=visitor.session_token,
                username=visitor.username,
                job_position=visitor.job_position,
                contact=visitor.contact,
                id=visitor.id,
            )

    # 创建新访客记录（允许重复）
    session_token = str(uuid.uuid4())
    visitor = VisitorUser(
        username=req.username,
        job_position=req.job_position,
        contact=req.contact,
        session_token=session_token,
    )
    db.add(visitor)
    await db.commit()
    await db.refresh(visitor)
    return VisitorLoginResponse(
        session_token=visitor.session_token,
        username=visitor.username,
        job_position=visitor.job_position,
        contact=visitor.contact,
        id=visitor.id,
    )


@router.get("/me")
async def get_visitor(session_token: str, db: AsyncSession = Depends(get_db)):
    """获取当前访客信息"""
    result = await db.execute(
        select(VisitorUser).where(VisitorUser.session_token == session_token)
    )
    visitor = result.scalar_one_or_none()
    if not visitor:
        raise HTTPException(status_code=404, detail="访客不存在")
    return VisitorLoginResponse(
        session_token=visitor.session_token,
        username=visitor.username,
        job_position=visitor.job_position,
        contact=visitor.contact,
        id=visitor.id,
    )


@router.post("/messages", response_model=VisitorMessageResponse)
async def create_message(req: VisitorMessageCreate, db: AsyncSession = Depends(get_db)):
    """访客发布留言（需要先登录）"""
    result = await db.execute(
        select(VisitorUser).where(VisitorUser.session_token == req.session_token)
    )
    visitor = result.scalar_one_or_none()
    if not visitor:
        raise HTTPException(status_code=401, detail="请先登录")

    msg = VisitorMessage(
        visitor_id=visitor.id,
        username=visitor.username,
        message=req.message,
    )
    db.add(msg)
    await db.commit()
    await db.refresh(msg)
    return VisitorMessageResponse(
        id=msg.id,
        visitor_id=msg.visitor_id,
        username=msg.username,
        message=msg.message,
        admin_reply=msg.admin_reply,
        created_at=msg.created_at,
    )


@router.get("/messages", response_model=list[VisitorMessageResponse])
async def get_messages(db: AsyncSession = Depends(get_db)):
    """获取公开留言列表"""
    result = await db.execute(
        select(VisitorMessage).order_by(desc(VisitorMessage.created_at)).limit(50)
    )
    messages = result.scalars().all()
    return [
        VisitorMessageResponse(
            id=m.id,
            visitor_id=m.visitor_id,
            username=m.username,
            message=m.message,
            admin_reply=m.admin_reply,
            created_at=m.created_at,
        )
        for m in messages
    ]
```

- [ ] **Step 2: 在 main.py 注册 router**

```python
from routers.visitor_router import router as visitor_router
# ...
app.include_router(visitor_router)
```

---

### Task 3: 后端管理员用户管理 API

**Files:**
- Modify: `backend/routers/admin_router.py`

- [ ] **Step 1: 添加用户管理接口**

```python
from models import User, Article, Message, VisitorUser, VisitorMessage
from schemas import AdminVisitorResponse, AdminVisitorDetail, VisitorMessageResponse


@router.get("/visitors", response_model=list[AdminVisitorResponse])
async def get_visitors(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """获取所有访客用户列表"""
    result = await db.execute(
        select(VisitorUser).order_by(desc(VisitorUser.created_at)).limit(100)
    )
    return result.scalars().all()


@router.get("/visitors/{visitor_id}")
async def get_visitor_detail(
    visitor_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """获取访客详情：基本信息 + AI对话记录 + 留言"""
    result = await db.execute(
        select(VisitorUser).where(VisitorUser.id == visitor_id)
    )
    visitor = result.scalar_one_or_none()
    if not visitor:
        raise HTTPException(status_code=404, detail="访客不存在")

    # 获取该访客的 AI 对话记录（通过 username 匹配——访客没有独立 session_id 对应）
    # 访客的 AI 对话存在 Message 表中，通过 session_id = "visitor_{id}_xxx" 匹配
    chat_result = await db.execute(
        select(Message).where(Message.session_id.like(f"visitor_{visitor_id}_%"))
        .order_by(desc(Message.created_at)).limit(50)
    )
    chat_logs = chat_result.scalars().all()

    # 获取该访客的留言
    msg_result = await db.execute(
        select(VisitorMessage).where(VisitorMessage.visitor_id == visitor_id)
        .order_by(desc(VisitorMessage.created_at))
    )
    messages = msg_result.scalars().all()

    return {
        "id": visitor.id,
        "username": visitor.username,
        "job_position": visitor.job_position,
        "contact": visitor.contact,
        "created_at": visitor.created_at,
        "chat_logs": [
            {
                "id": m.id,
                "question": m.question,
                "answer": m.answer,
                "is_unanswered": m.is_unanswered,
                "created_at": m.created_at,
            }
            for m in chat_logs
        ],
        "messages": [
            {
                "id": m.id,
                "visitor_id": m.visitor_id,
                "username": m.username,
                "message": m.message,
                "admin_reply": m.admin_reply,
                "created_at": m.created_at,
            }
            for m in messages
        ],
    }


@router.put("/visitors/messages/{message_id}")
async def update_visitor_message(
    message_id: int,
    data: VisitorMessageUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """管理员编辑访客留言内容"""
    result = await db.execute(
        select(VisitorMessage).where(VisitorMessage.id == message_id)
    )
    msg = result.scalar_one_or_none()
    if not msg:
        raise HTTPException(status_code=404, detail="留言不存在")
    if data.message is not None:
        msg.message = data.message
    await db.commit()
    return {"message": "留言已更新"}


@router.put("/visitors/messages/{message_id}/reply")
async def reply_visitor_message(
    message_id: int,
    data: AdminReplyUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """管理员添加/编辑回复"""
    result = await db.execute(
        select(VisitorMessage).where(VisitorMessage.id == message_id)
    )
    msg = result.scalar_one_or_none()
    if not msg:
        raise HTTPException(status_code=404, detail="留言不存在")
    msg.admin_reply = data.admin_reply
    await db.commit()
    return {"message": "回复已添加"}
```

---

### Task 4: 前端类型与 API 客户端

**Files:**
- Modify: `frontend/src/types/index.ts`
- Modify: `frontend/src/api/client.ts`

- [ ] **Step 1: 添加前端类型**

```typescript
// 在 types/index.ts 中添加
export interface VisitorInfo {
  session_token: string
  username?: string | null
  job_position?: string | null
  contact?: string | null
  id: number
}

export interface VisitorMessageItem {
  id: number
  visitor_id: number
  username?: string | null
  message: string
  admin_reply?: string | null
  created_at: string
}

export interface AdminVisitor {
  id: number
  username?: string | null
  job_position?: string | null
  contact?: string | null
  created_at: string
}

export interface AdminVisitorDetail extends AdminVisitor {
  chat_logs: Array<{
    id: number
    question: string
    answer: string
    is_unanswered: boolean
    created_at: string
  }>
  messages: VisitorMessageItem[]
}
```

- [ ] **Step 2: 支持访客 token**

访客 token 和 admin token 不同，需要分开存储。修改 `api/client.ts` 在请求时附加访客 token：

```typescript
const VISITOR_TOKEN_KEY = 'visitor_session_token'

export function getVisitorToken(): string | null {
  return localStorage.getItem(VISITOR_TOKEN_KEY)
}

export function setVisitorToken(token: string) {
  localStorage.setItem(VISITOR_TOKEN_KEY, token)
}

export function clearVisitorToken() {
  localStorage.removeItem(VISITOR_TOKEN_KEY)
}

// 在 api.ts 中已有 visitorInfo 存储的 getter
export function getVisitorInfo() {
  try {
    const info = localStorage.getItem('visitor_info')
    return info ? JSON.parse(info) : null
  } catch {
    return null
  }
}

export function setVisitorInfo(info: object) {
  localStorage.setItem('visitor_info', JSON.stringify(info))
}
```

---

### Task 5: 首页改造

**Files:**
- Modify: `frontend/src/pages/Home.tsx`

首页需要：
1. 删除底部"管理员登录"链接
2. 添加双击底部区域弹出管理员登录弹窗
3. 在右侧快捷链接上方添加访客登录表单

- [ ] **Step 1: 重构 Home.tsx**

```tsx
// 关键改动：
// 1. 删除底部 <section> 中的管理员登录链接
// 2. 添加底部双击检测区域
// 3. 在右侧快捷链接上方添加登录卡片
// 4. 新增状态管理（adminLoginModal, visitor form 等）
```

核心思路：
- 底部 section 改为 `onDoubleClick` → 设置 `showAdminModal = true`
- 右侧 quick links 上方添加登录卡片
- 登录成功存入 localStorage，表单变为"已登录"状态

---

### Task 6: 联系方式页面改造

**Files:**
- Modify: `frontend/src/pages/Contact.tsx`

在页面最下方添加两栏布局：
- 左栏：登录表单（预填 + 联系方式 + 立即联系按钮）
- 右栏：留言板（需登录才能留言 + 展示所有留言）

---

### Task 7: 管理员后台增强

**Files:**
- Modify: `frontend/src/pages/admin/ChatLogs.tsx` — 添加刷新按钮
- Create: `frontend/src/pages/admin/UsersManage.tsx` — 用户管理页面
- Modify: `frontend/src/components/AdminLayout.tsx` — 添加用户管理入口

---

### Task 8: 部署

运行 `start.py` 启动并验证所有功能正常工作后，提交并推送代码到 GitHub。
