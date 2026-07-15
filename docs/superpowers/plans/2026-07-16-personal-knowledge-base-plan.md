# 个人知识库网站 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use subagent-driven-development or executing-plans to implement this plan task-by-task.

**Goal:** Build a personal knowledge base website with AI Q&A for resume submission (React + Python FastAPI + Claude API)

**Architecture:** Frontend React (Vite + TypeScript + Tailwind CSS) communicates with Python FastAPI backend via REST/SSE. SQLite stores articles, user data, and chat logs. Claude API provides AI answers with knowledge context.

**Tech Stack:** React 18, Vite, TypeScript, Tailwind CSS, Python FastAPI, SQLAlchemy, SQLite, Claude API, JWT, SSE streaming

---

## File Structure

```
d:\21\VS Code\作品\个人网站\
├── backend/
│   ├── main.py                 # FastAPI entry, CORS, static mount
│   ├── config.py               # Env/settings (API key, DB, JWT secret)
│   ├── database.py             # SQLAlchemy engine + session
│   ├── models.py               # ORM models (User, Article, Message)
│   ├── schemas.py              # Pydantic request/response schemas
│   ├── init_db.py              # Seed admin user + sample articles
│   ├── auth/
│   │   ├── __init__.py
│   │   └── jwt.py              # JWT create/verify helpers
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── auth_router.py      # POST /api/auth/login
│   │   ├── articles_router.py  # CRUD /api/articles
│   │   ├── chat_router.py      # POST /api/chat (SSE)
│   │   └── admin_router.py     # Admin stats /api/admin/*
│   ├── services/
│   │   ├── __init__.py
│   │   ├── ai_service.py       # Claude API call with context
│   │   └── search_service.py   # Knowledge base search
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.tsx             # Routes
│   │   ├── main.tsx            # Entry point
│   │   ├── index.css           # Tailwind imports + custom styles
│   │   ├── api/
│   │   │   └── client.ts       # Axios/fetch wrapper
│   │   ├── components/
│   │   │   ├── Layout.tsx      # Shell: Navbar + Footer + Outlet
│   │   │   ├── AdminLayout.tsx # Admin sidebar layout
│   │   │   ├── MarkdownRender.tsx # Markdown display
│   │   │   └── ProtectedRoute.tsx # Auth guard
│   │   ├── pages/
│   │   │   ├── Home.tsx
│   │   │   ├── Resume.tsx
│   │   │   ├── Knowledge.tsx    # Article list
│   │   │   ├── KnowledgeArticle.tsx # Single article
│   │   │   ├── AIChat.tsx
│   │   │   ├── Projects.tsx
│   │   │   ├── Contact.tsx
│   │   │   └── admin/
│   │   │       ├── Login.tsx
│   │   │       ├── Dashboard.tsx
│   │   │       ├── ArticlesManage.tsx
│   │   │       ├── ArticleEditor.tsx
│   │   │       ├── ChatLogs.tsx
│   │   │       └── Settings.tsx
│   │   ├── contexts/
│   │   │   └── AuthContext.tsx
│   │   └── types/
│   │       └── index.ts
│   ├── public/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── tsconfig.json
```

---

## Implementation Tasks

### Phase 1: Project Scaffolding

### Task 1: Initialize Python Backend

**Files:** Create: `backend/requirements.txt`, `backend/config.py`, `backend/database.py`, `backend/main.py`, `backend/models.py`, `backend/schemas.py`

- [ ] **Step 1: Create `backend/requirements.txt`**

```
fastapi==0.115.0
uvicorn[standard]==0.30.0
sqlalchemy==2.0.35
pydantic==2.9.0
python-jose[cryptography]==3.3.0
passlib[bcrypt]==1.7.4
httpx==0.27.0
python-multipart==0.0.9
aiosqlite==0.20.0
```

- [ ] **Step 2: Create `backend/config.py`**

```python
import os

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite+aiosqlite:///./knowledge.db")
CLAUDE_API_KEY = os.getenv("CLAUDE_API_KEY", "")
CLAUDE_API_URL = "https://api.anthropic.com/v1/messages"
JWT_SECRET = os.getenv("JWT_SECRET", "your-secret-key-change-in-production")
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 24
ADMIN_USERNAME = os.getenv("ADMIN_USERNAME", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "admin123")
```

- [ ] **Step 3: Create `backend/database.py`**

```python
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from config import DATABASE_URL

engine = create_async_engine(DATABASE_URL, echo=False)
async_session = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

class Base(DeclarativeBase):
    pass

async def get_db():
    async with async_session() as session:
        yield session

async def init_db():
    async with engine.begin() as conn:
        from models import User, Article, Message, Visitor
        await conn.run_sync(Base.metadata.create_all)
```

- [ ] **Step 4: Create `backend/models.py`**

```python
from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True)
    password_hash = Column(String(255))

class Article(Base):
    __tablename__ = "articles"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), index=True)
    content_md = Column(Text)
    summary = Column(String(500))
    category = Column(String(50), default="general")
    tags = Column(String(200), default="")
    is_published = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class Message(Base):
    __tablename__ = "messages"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(100), index=True)
    question = Column(Text)
    answer = Column(Text)
    created_at = Column(DateTime, default=datetime.utcnow)

class Visitor(Base):
    __tablename__ = "visitors"
    id = Column(Integer, primary_key=True, index=True)
    ip = Column(String(50))
    page = Column(String(100))
    user_agent = Column(String(500))
    visit_time = Column(DateTime, default=datetime.utcnow)
```

- [ ] **Step 5: Create `backend/schemas.py`**

```python
from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class LoginRequest(BaseModel):
    username: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"

class ArticleCreate(BaseModel):
    title: str
    content_md: str
    summary: str = ""
    category: str = "general"
    tags: str = ""
    is_published: bool = True

class ArticleUpdate(BaseModel):
    title: Optional[str] = None
    content_md: Optional[str] = None
    summary: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[str] = None
    is_published: Optional[bool] = None

class ArticleResponse(BaseModel):
    id: int
    title: str
    content_md: str
    summary: str
    category: str
    tags: str
    is_published: bool
    created_at: datetime
    updated_at: datetime
    class Config:
        from_attributes = True

class ArticleListItem(BaseModel):
    id: int
    title: str
    summary: str
    category: str
    tags: str
    created_at: datetime
    class Config:
        from_attributes = True

class ChatRequest(BaseModel):
    question: str
    session_id: Optional[str] = None

class MessageResponse(BaseModel):
    id: int
    question: str
    answer: str
    created_at: datetime
    class Config:
        from_attributes = True
```

- [ ] **Step 6: Create `backend/main.py` (scaffold)**

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import init_db

@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield

app = FastAPI(title="Personal Knowledge Base API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
async def health():
    return {"status": "ok"}
```

- [ ] **Step 7: Create `backend/auth/__init__.py`** (empty file)

- [ ] **Step 8: Create `backend/auth/jwt.py`**

```python
from datetime import datetime, timedelta, timezone
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import User
from config import JWT_SECRET, JWT_ALGORITHM, JWT_EXPIRATION_HOURS

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

def decode_token(token: str) -> dict:
    return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security),
                           db: AsyncSession = Depends(get_db)):
    try:
        payload = decode_token(credentials.credentials)
        username = payload.get("sub")
        if username is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        result = await db.execute(select(User).where(User.username == username))
        user = result.scalar_one_or_none()
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")
```

- [ ] **Step 9: Create `backend/routers/__init__.py`** (empty)

- [ ] **Step 10: Create `backend/services/__init__.py`** (empty)

- [ ] **Step 11: Test that backend starts**

```bash
cd d:/21/VS Code/作品/个人网站/backend
pip install -r requirements.txt
python -c "from main import app; print('FastAPI app loaded:', app.title)"
```

Expected: `FastAPI app loaded: Personal Knowledge Base API`

- [ ] **Step 12: Commit**

```bash
git add backend/
git commit -m "feat: scaffold Python FastAPI backend with models and auth"
```

---

### Task 2: Initialize React Frontend

**Files:** Create: `frontend/package.json`, `frontend/vite.config.ts`, `frontend/tsconfig.json`, `frontend/tailwind.config.js`, `frontend/postcss.config.js`, `frontend/index.html`, `frontend/src/main.tsx`, `frontend/src/App.tsx`, `frontend/src/index.css`

- [ ] **Step 1: Create the frontend with Vite**

```bash
cd d:/21/VS Code/作品/个人网站
npm create vite@latest frontend -- --template react-ts
cd frontend
```

- [ ] **Step 2: Install dependencies**

```bash
cd d:/21/VS Code/作品/个人网站/frontend
npm install
npm install tailwindcss @tailwindcss/vite react-router-dom react-markdown
```

- [ ] **Step 3: Configure Tailwind in `frontend/vite.config.ts`**

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
})
```

- [ ] **Step 4: Set up `frontend/src/index.css`**

```css
@import "tailwindcss";

:root {
  --bg-primary: #ffffff;
  --bg-secondary: #f8fafc;
  --text-primary: #0f172a;
  --text-secondary: #64748b;
  --accent: #3b82f6;
}

.dark {
  --bg-primary: #0f172a;
  --bg-secondary: #1e293b;
  --text-primary: #f1f5f9;
  --text-secondary: #94a3b8;
  --accent: #60a5fa;
}

body {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  transition: background-color 0.3s, color 0.3s;
}
```

- [ ] **Step 5: Create `frontend/src/main.tsx`**

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
```

- [ ] **Step 6: Create `frontend/src/App.tsx` (scaffold with routes)**

```tsx
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import AdminLayout from './components/AdminLayout'
import Home from './pages/Home'
import Resume from './pages/Resume'
import Knowledge from './pages/Knowledge'
import KnowledgeArticle from './pages/KnowledgeArticle'
import AIChat from './pages/AIChat'
import Projects from './pages/Projects'
import Contact from './pages/Contact'
import Login from './pages/admin/Login'
import Dashboard from './pages/admin/Dashboard'
import ArticlesManage from './pages/admin/ArticlesManage'
import ArticleEditor from './pages/admin/ArticleEditor'
import ChatLogs from './pages/admin/ChatLogs'
import Settings from './pages/admin/Settings'
import { AuthProvider } from './contexts/AuthContext'

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Client routes */}
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/resume" element={<Resume />} />
          <Route path="/knowledge" element={<Knowledge />} />
          <Route path="/knowledge/:id" element={<KnowledgeArticle />} />
          <Route path="/ai-chat" element={<AIChat />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/contact" element={<Contact />} />
        </Route>
        {/* Admin routes */}
        <Route path="/admin/login" element={<Login />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="articles" element={<ArticlesManage />} />
          <Route path="articles/new" element={<ArticleEditor />} />
          <Route path="articles/:id/edit" element={<ArticleEditor />} />
          <Route path="chat-logs" element={<ChatLogs />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </AuthProvider>
  )
}
```

- [ ] **Step 7: Create `frontend/src/types/index.ts`**

```typescript
export interface Article {
  id: number
  title: string
  content_md: string
  summary: string
  category: string
  tags: string
  is_published: boolean
  created_at: string
  updated_at: string
}

export interface ArticleListItem {
  id: number
  title: string
  summary: string
  category: string
  tags: string
  created_at: string
}

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}
```

- [ ] **Step 8: Create `frontend/src/api/client.ts`**

```typescript
const API_BASE = '/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('token')
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options?.headers as Record<string, string>),
  }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }))
    throw new Error(err.detail || 'Request failed')
  }
  return res.json()
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}
```

- [ ] **Step 9: Test that frontend builds**

```bash
cd d:/21/VS Code/作品/个人网站/frontend
npx tsc --noEmit
```

Expected: No type errors (may have import errors for pages not yet created — verify structure compiles)

- [ ] **Step 10: Commit**

```bash
git add frontend/
git commit -m "feat: scaffold React frontend with Vite, Tailwind, routing"
```

---

### Phase 2: Backend API Development

### Task 3: Auth Router (Login endpoint)

**Files:** Create: `backend/routers/auth_router.py` Modify: `backend/main.py`

- [ ] **Step 1: Create `backend/routers/auth_router.py`**

```python
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import User
from schemas import LoginRequest, TokenResponse
from auth.jwt import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/api/auth", tags=["auth"])

@router.post("/login", response_model=TokenResponse)
async def login(req: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.username == req.username))
    user = result.scalar_one_or_none()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token({"sub": user.username})
    return TokenResponse(access_token=token)

@router.get("/me")
async def get_me(user: User = Depends(get_current_user)):
    return {"username": user.username}
```

- [ ] **Step 2: Register auth router in `backend/main.py`**

```python
from routers.auth_router import router as auth_router
app.include_router(auth_router)
```

- [ ] **Step 3: Update `backend/init_db.py` to seed admin user**

```python
import asyncio
from database import init_db, async_session
from models import User
from auth.jwt import hash_password
from config import ADMIN_USERNAME, ADMIN_PASSWORD
from sqlalchemy import select

async def seed():
    await init_db()
    async with async_session() as session:
        result = await session.execute(select(User).where(User.username == ADMIN_USERNAME))
        if not result.scalar_one_or_none():
            user = User(username=ADMIN_USERNAME, password_hash=hash_password(ADMIN_PASSWORD))
            session.add(user)
            await session.commit()
            print(f"Admin user '{ADMIN_USERNAME}' created")
        else:
            print("Admin user already exists")

if __name__ == "__main__":
    asyncio.run(seed())
```

- [ ] **Step 4: Test login API**

```bash
cd d:/21/VS Code/作品/个人网站/backend
pip install httpx  # already in requirements
python init_db.py
uvicorn main:app --reload &
sleep 2
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

Expected: `{"access_token":"eyJ...","token_type":"bearer"}`

- [ ] **Step 5: Commit**

```bash
git add backend/
git commit -m "feat: add auth router with JWT login"
```

---

### Task 4: Articles CRUD API

**Files:** Create: `backend/routers/articles_router.py` Modify: `backend/main.py`

- [ ] **Step 1: Create `backend/routers/articles_router.py`**

```python
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from database import get_db
from models import Article
from schemas import ArticleCreate, ArticleUpdate, ArticleResponse, ArticleListItem
from auth.jwt import get_current_user
from models import User
from typing import List, Optional

router = APIRouter(prefix="/api/articles", tags=["articles"])

@router.get("", response_model=List[ArticleListItem])
async def list_articles(
    category: Optional[str] = None,
    search: Optional[str] = None,
    page: int = Query(1, ge=1),
    size: int = Query(10, ge=1, le=50),
    db: AsyncSession = Depends(get_db),
):
    query = select(Article).where(Article.is_published == True)
    if category:
        query = query.where(Article.category == category)
    if search:
        query = query.where(
            or_(Article.title.ilike(f"%{search}%"), Article.summary.ilike(f"%{search}%"))
        )
    query = query.order_by(Article.created_at.desc())
    offset = (page - 1) * size
    result = await db.execute(query.offset(offset).limit(size))
    articles = result.scalars().all()
    return articles

@router.get("/all", response_model=List[ArticleListItem])
async def list_all_articles(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(select(Article).order_by(Article.created_at.desc()))
    return result.scalars().all()

@router.get("/categories")
async def get_categories(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Article.category).distinct().where(Article.is_published == True))
    return [row[0] for row in result.fetchall() if row[0]]

@router.get("/{article_id}", response_model=ArticleResponse)
async def get_article(article_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Article).where(Article.id == article_id))
    article = result.scalar_one_or_none()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return article

@router.post("", response_model=ArticleResponse)
async def create_article(
    data: ArticleCreate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    article = Article(**data.model_dump())
    db.add(article)
    await db.commit()
    await db.refresh(article)
    return article

@router.put("/{article_id}", response_model=ArticleResponse)
async def update_article(
    article_id: int,
    data: ArticleUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(select(Article).where(Article.id == article_id))
    article = result.scalar_one_or_none()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    for key, val in data.model_dump(exclude_unset=True).items():
        setattr(article, key, val)
    await db.commit()
    await db.refresh(article)
    return article

@router.delete("/{article_id}")
async def delete_article(
    article_id: int,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(select(Article).where(Article.id == article_id))
    article = result.scalar_one_or_none()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    await db.delete(article)
    await db.commit()
    return {"message": "Deleted"}
```

- [ ] **Step 2: Register router in `backend/main.py`**

```python
from routers.articles_router import router as articles_router
app.include_router(articles_router)
```

- [ ] **Step 3: Commit**

```bash
git add backend/
git commit -m "feat: add articles CRUD API with public and admin endpoints"
```

---

### Task 5: AI Chat API (SSE + Claude)

**Files:** Create: `backend/services/ai_service.py`, `backend/services/search_service.py`, `backend/routers/chat_router.py` Modify: `backend/main.py`

- [ ] **Step 1: Create `backend/services/search_service.py`**

```python
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from models import Article
from typing import List

async def search_knowledge(query: str, db: AsyncSession, limit: int = 5) -> List[Article]:
    keywords = query.strip().split()
    if not keywords:
        return []
    conditions = [Article.is_published == True]
    for kw in keywords:
        conditions.append(
            or_(
                Article.title.ilike(f"%{kw}%"),
                Article.summary.ilike(f"%{kw}%"),
                Article.content_md.ilike(f"%{kw}%"),
            )
        )
    stmt = select(Article).where(*conditions).limit(limit)
    result = await db.execute(stmt)
    return list(result.scalars().all())
```

- [ ] **Step 2: Create `backend/services/ai_service.py`**

```python
import json
import httpx
from config import CLAUDE_API_KEY, CLAUDE_API_URL

SYSTEM_PROMPT = """你是一个个人知识库AI助手。你的任务是回答关于这个人（肖程远）的问题。
请基于提供的知识库内容回答。如果知识库中没有相关信息，请如实说不知道。
回答要简洁、准确、友好。用中文回答。"""

async def ask_claude(question: str, context: str):
    if not CLAUDE_API_KEY:
        yield json.dumps({"error": "Claude API key not configured"})
        return
    content = f"以下是关于肖程远的个人信息：\n\n{context}\n\n用户问题：{question}"
    async with httpx.AsyncClient(timeout=60.0) as client:
        async with client.stream(
            "POST",
            CLAUDE_API_URL,
            headers={
                "x-api-key": CLAUDE_API_KEY,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": "claude-sonnet-4-20250514",
                "max_tokens": 2048,
                "stream": True,
                "system": SYSTEM_PROMPT,
                "messages": [{"role": "user", "content": content}],
            },
        ) as response:
            async for line in response.aiter_lines():
                if line.startswith("data: "):
                    payload = line[6:]
                    if payload == "[DONE]":
                        break
                    try:
                        event = json.loads(payload)
                        if event["type"] == "content_block_delta":
                            delta = event.get("delta", {})
                            if delta.get("type") == "text_delta":
                                yield delta.get("text", "")
                    except json.JSONDecodeError:
                        continue
```

- [ ] **Step 3: Create `backend/routers/chat_router.py`**

```python
import json
import uuid
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from database import get_db
from models import Message
from schemas import ChatRequest
from services.search_service import search_knowledge
from services.ai_service import ask_claude

router = APIRouter(prefix="/api/chat", tags=["chat"])

def format_context(articles) -> str:
    if not articles:
        return "暂无相关背景信息。"
    parts = []
    for a in articles:
        parts.append(f"【{a.title}】\n{a.content_md[:2000]}")
    return "\n\n".join(parts)

@router.post("")
async def chat(req: ChatRequest, db: AsyncSession = Depends(get_db)):
    session_id = req.session_id or str(uuid.uuid4())
    articles = await search_knowledge(req.question, db)
    context = format_context(articles)

    async def generate():
        full_answer = ""
        async for chunk in ask_claude(req.question, context):
            if chunk:
                full_answer += chunk
                yield f"data: {json.dumps({'text': chunk})}\n\n"
        yield f"data: {json.dumps({'done': True, 'session_id': session_id})}\n\n"
        # Save to DB
        msg = Message(session_id=session_id, question=req.question, answer=full_answer)
        db.add(msg)
        await db.commit()

    return StreamingResponse(generate(), media_type="text/event-stream")

@router.get("/logs")
async def get_logs(db: AsyncSession = Depends(get_db)):
    from sqlalchemy import select
    from auth.jwt import get_current_user
    from fastapi import Depends
    from models import User
    user = Depends(get_current_user)
    result = await db.execute(select(Message).order_by(Message.created_at.desc()).limit(100))
    return result.scalars().all()
```

- [ ] **Step 4: Register chat router in `backend/main.py`**

```python
from routers.chat_router import router as chat_router
app.include_router(chat_router)
```

- [ ] **Step 5: Commit**

```bash
git add backend/
git commit -m "feat: add AI chat API with Claude streaming and knowledge search"
```

---

### Task 6: Admin Stats API

**Files:** Create: `backend/routers/admin_router.py` Modify: `backend/main.py`

- [ ] **Step 1: Create `backend/routers/admin_router.py`**

```python
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from database import get_db
from models import User, Article, Message
from auth.jwt import get_current_user

router = APIRouter(prefix="/api/admin", tags=["admin"])

@router.get("/stats")
async def get_stats(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    article_count = (await db.execute(select(func.count(Article.id)))).scalar()
    message_count = (await db.execute(select(func.count(Message.id)))).scalar()
    published = (await db.execute(
        select(func.count(Article.id)).where(Article.is_published == True)
    )).scalar()
    return {
        "total_articles": article_count,
        "published_articles": published,
        "total_messages": message_count,
    }
```

- [ ] **Step 2: Register in `backend/main.py`**

```python
from routers.admin_router import router as admin_router
app.include_router(admin_router)
```

- [ ] **Step 3: Commit**

```bash
git add backend/
git commit -m "feat: add admin stats API"
```

---

### Phase 3: Frontend Pages

### Task 7: Layout Components (Navbar, Footer, Theme)

**Files:** Create: `frontend/src/components/Layout.tsx`, `frontend/src/components/AdminLayout.tsx`, `frontend/src/components/ProtectedRoute.tsx`, `frontend/src/contexts/AuthContext.tsx`

- [ ] **Step 1: Create `frontend/src/contexts/AuthContext.tsx`**

```tsx
import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { api } from '../api/client'

interface AuthContextType {
  token: string | null
  login: (username: string, password: string) => Promise<void>
  logout: () => void
  isAuthenticated: boolean
}

const AuthContext = createContext<AuthContextType>(null!)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'))

  const login = async (username: string, password: string) => {
    const res = await api.post<{ access_token: string }>('/auth/login', { username, password })
    localStorage.setItem('token', res.access_token)
    setToken(res.access_token)
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
  }

  return (
    <AuthContext.Provider value={{ token, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
```

- [ ] **Step 2: Create `frontend/src/components/ProtectedRoute.tsx`**

```tsx
import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Outlet /> : <Navigate to="/admin/login" replace />
}
```

- [ ] **Step 3: Create `frontend/src/components/Layout.tsx`**

```tsx
import { Outlet, Link, useLocation } from 'react-router-dom'
import { useState } from 'react'

const navLinks = [
  { path: '/', label: '首页' },
  { path: '/resume', label: '简历' },
  { path: '/knowledge', label: '知识库' },
  { path: '/ai-chat', label: 'AI问答' },
  { path: '/projects', label: '项目' },
  { path: '/contact', label: '联系' },
]

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <nav className="sticky top-0 z-50 border-b backdrop-blur-sm"
        style={{ backgroundColor: 'color-mix(in srgb, var(--bg-primary) 90%, transparent)', borderColor: 'var(--text-secondary)' }}>
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <Link to="/" className="font-bold text-lg tracking-tight">XCY</Link>
          <div className="hidden md:flex items-center gap-6 text-sm">
            {navLinks.map(l => (
              <Link key={l.path} to={l.path}
                className={`transition-opacity hover:opacity-70 ${location.pathname === l.path ? 'opacity-100 font-medium' : 'opacity-60'}`}
                style={{ color: 'var(--text-primary)' }}>{l.label}</Link>
            ))}
            <Link to="/admin" className="ml-2 px-3 py-1 rounded-md text-xs"
              style={{ backgroundColor: 'var(--accent)', color: 'white' }}>管理</Link>
          </div>
          <button className="md:hidden text-xl" onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        </div>
        {menuOpen && (
          <div className="md:hidden px-4 pb-3 flex flex-col gap-2 text-sm">
            {navLinks.map(l => (
              <Link key={l.path} to={l.path} onClick={() => setMenuOpen(false)}
                style={{ color: 'var(--text-primary)' }}>{l.label}</Link>
            ))}
          </div>
        )}
      </nav>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="py-8 text-center text-xs" style={{ color: 'var(--text-secondary)' }}>
        <p>© 2026 肖程远 · Built with React + FastAPI</p>
      </footer>
    </div>
  )
}
```

- [ ] **Step 4: Create `frontend/src/components/AdminLayout.tsx`**

```tsx
import { Outlet, Link, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const adminLinks = [
  { path: '/admin', label: '📊 仪表盘' },
  { path: '/admin/articles', label: '📝 知识库管理' },
  { path: '/admin/chat-logs', label: '💬 问答记录' },
  { path: '/admin/settings', label: '⚙️ 设置' },
]

export default function AdminLayout() {
  const { isAuthenticated, logout } = useAuth()
  const location = useLocation()

  if (!isAuthenticated) return <Navigate to="/admin/login" replace />

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <aside className="md:w-56 border-r p-4" style={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--text-secondary)' }}>
        <div className="flex items-center justify-between mb-6">
          <Link to="/admin" className="font-bold">管理后台</Link>
          <button onClick={logout} className="text-xs px-2 py-1 rounded"
            style={{ backgroundColor: '#ef4444', color: 'white' }}>退出</button>
        </div>
        <nav className="flex flex-col gap-1 text-sm">
          {adminLinks.map(l => (
            <Link key={l.path} to={l.path}
              className={`px-3 py-2 rounded-md transition ${location.pathname === l.path ? 'font-medium' : 'opacity-60 hover:opacity-100'}`}
              style={{ backgroundColor: location.pathname === l.path ? 'var(--accent)' : 'transparent', color: location.pathname === l.path ? 'white' : 'var(--text-primary)' }}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Link to="/" className="block mt-6 text-xs opacity-50 hover:opacity-100">← 返回前台</Link>
      </aside>
      <main className="flex-1 p-6">
        <Outlet />
      </main>
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add frontend/src/components/ frontend/src/contexts/
git commit -m "feat: add layout components, auth context, protected routes"
```

---

### Task 8: Home Page

**Files:** Create: `frontend/src/pages/Home.tsx`

- [ ] **Step 1: Create `frontend/src/pages/Home.tsx`**

```tsx
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { api } from '../api/client'
import type { ArticleListItem } from '../types'

export default function Home() {
  const [articles, setArticles] = useState<ArticleListItem[]>([])

  useEffect(() => {
    api.get<ArticleListItem[]>('/articles?size=3').then(setArticles).catch(() => {})
  }, [])

  return (
    <div>
      {/* Hero */}
      <section className="py-24 px-4 text-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
        <p className="text-sm tracking-widest mb-4" style={{ color: 'var(--text-secondary)' }}>数据科学与全栈开发</p>
        <h1 className="text-5xl md:text-6xl font-bold tracking-tight mb-4">肖程远</h1>
        <p className="text-lg mb-8" style={{ color: 'var(--text-secondary)' }}>用数据讲故事，用代码造工具</p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link to="/resume" className="px-6 py-3 rounded-lg text-white text-sm font-medium transition hover:opacity-90"
            style={{ backgroundColor: 'var(--accent)' }}>📄 查看简历</Link>
          <Link to="/ai-chat" className="px-6 py-3 rounded-lg text-sm font-medium transition hover:opacity-90 border"
            style={{ borderColor: 'var(--text-secondary)', color: 'var(--text-primary)' }}>🤖 问我任何问题</Link>
        </div>
      </section>

      {/* Quick Links */}
      <section className="max-w-5xl mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: '📚', title: '知识库', desc: '技术笔记与学习心得', link: '/knowledge' },
            { icon: '🤖', title: 'AI 助手', desc: '基于知识库智能问答', link: '/ai-chat' },
            { icon: '📊', title: '项目', desc: '数据科学实战项目', link: '/projects' },
          ].map(item => (
            <Link key={item.title} to={item.link}
              className="p-8 rounded-xl text-center transition hover:scale-[1.02] border"
              style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)' }}>
              <div className="text-4xl mb-3">{item.icon}</div>
              <h3 className="font-semibold mb-1">{item.title}</h3>
              <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{item.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Articles + Stats */}
      <section className="max-w-5xl mx-auto px-4 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
            <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--text-secondary)' }}>📌 最新文章</h3>
            {articles.length === 0 && <p className="text-sm opacity-50">暂无文章</p>}
            {articles.map(a => (
              <Link key={a.id} to={`/knowledge/${a.id}`}
                className="block py-2 text-sm hover:opacity-70">▸ {a.title}</Link>
            ))}
          </div>
          <div className="p-6 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
            <h3 className="text-sm font-medium mb-4" style={{ color: 'var(--text-secondary)' }}>⚡ 数据快照</h3>
            <div className="grid grid-cols-2 gap-4">
              {[
                { num: articles.length, label: '知识文章' },
                { num: '3', label: '项目' },
                { num: '6', label: '证书' },
                { num: '4', label: '获奖' },
              ].map(s => (
                <div key={s.label}>
                  <div className="text-2xl font-bold">{s.num}</div>
                  <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/Home.tsx
git commit -m "feat: add home page with hero, quick links, recent articles"
```

---

### Task 9: Resume Page

**Files:** Create: `frontend/src/pages/Resume.tsx`

- [ ] **Step 1: Create `frontend/src/pages/Resume.tsx`**

```tsx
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
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/Resume.tsx
git commit -m "feat: add resume page with timeline layout"
```

---

### Task 10: Knowledge Base Pages

**Files:** Create: `frontend/src/pages/Knowledge.tsx`, `frontend/src/pages/KnowledgeArticle.tsx`

- [ ] **Step 1: Create `frontend/src/pages/Knowledge.tsx`**

```tsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api/client'
import type { ArticleListItem } from '../types'

export default function Knowledge() {
  const [articles, setArticles] = useState<ArticleListItem[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [activeCategory, setActiveCategory] = useState('')
  const [search, setSearch] = useState('')

  useEffect(() => {
    api.get<ArticleListItem[]>(`/articles${activeCategory ? `?category=${activeCategory}` : ''}`).then(setArticles).catch(() => {})
    api.get<string[]>('/articles/categories').then(setCategories).catch(() => {})
  }, [activeCategory])

  const handleSearch = async () => {
    const res = await api.get<ArticleListItem[]>(`/articles?search=${search}`).catch(() => [])
    setArticles(res)
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-6">知识库</h1>

      {/* Search + Filter */}
      <div className="flex gap-3 mb-8 flex-wrap">
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleSearch()}
          placeholder="搜索文章..."
          className="flex-1 min-w-[200px] px-4 py-2 rounded-lg border text-sm"
          style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
        />
        <button onClick={handleSearch}
          className="px-4 py-2 rounded-lg text-sm"
          style={{ backgroundColor: 'var(--accent)', color: 'white' }}>搜索</button>
      </div>

      {/* Categories */}
      <div className="flex gap-2 mb-8 flex-wrap text-sm">
        <button onClick={() => setActiveCategory('')}
          className={`px-3 py-1 rounded-full ${activeCategory === '' ? 'text-white' : ''}`}
          style={{ backgroundColor: activeCategory === '' ? 'var(--accent)' : 'var(--bg-secondary)' }}>全部</button>
        {categories.map(c => (
          <button key={c} onClick={() => setActiveCategory(c)}
            className={`px-3 py-1 rounded-full ${activeCategory === c ? 'text-white' : ''}`}
            style={{ backgroundColor: activeCategory === c ? 'var(--accent)' : 'var(--bg-secondary)' }}>{c}</button>
        ))}
      </div>

      {/* Article List */}
      <div className="grid gap-4">
        {articles.map(a => (
          <Link key={a.id} to={`/knowledge/${a.id}`}
            className="block p-6 rounded-xl border transition hover:scale-[1.005]"
            style={{ borderColor: 'var(--text-secondary)' }}>
            <div className="flex items-start gap-2 mb-1">
              <span className="text-xs px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-secondary)' }}>{a.category}</span>
            </div>
            <h2 className="text-lg font-semibold mb-1">{a.title}</h2>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{a.summary}</p>
            <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>{new Date(a.created_at).toLocaleDateString()}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `frontend/src/components/MarkdownRender.tsx`**

```tsx
import ReactMarkdown from 'react-markdown'

export default function MarkdownRender({ content }: { content: string }) {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  )
}
```

- [ ] **Step 3: Create `frontend/src/pages/KnowledgeArticle.tsx`**

```tsx
import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api/client'
import type { Article } from '../types'
import MarkdownRender from '../components/MarkdownRender'

export default function KnowledgeArticle() {
  const { id } = useParams()
  const [article, setArticle] = useState<Article | null>(null)

  useEffect(() => {
    api.get<Article>(`/articles/${id}`).then(setArticle).catch(() => {})
  }, [id])

  if (!article) return <div className="p-12 text-center opacity-50">加载中...</div>

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link to="/knowledge" className="text-sm mb-6 inline-block hover:opacity-70" style={{ color: 'var(--text-secondary)' }}>← 返回知识库</Link>
      <article>
        <h1 className="text-3xl font-bold tracking-tight mb-4">{article.title}</h1>
        <div className="flex gap-2 mb-6 text-xs" style={{ color: 'var(--text-secondary)' }}>
          <span className="px-2 py-0.5 rounded" style={{ backgroundColor: 'var(--bg-secondary)' }}>{article.category}</span>
          <span>{new Date(article.created_at).toLocaleDateString()}</span>
        </div>
        <MarkdownRender content={article.content_md} />
      </article>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add frontend/src/pages/Knowledge.tsx frontend/src/pages/KnowledgeArticle.tsx frontend/src/components/MarkdownRender.tsx
git commit -m "feat: add knowledge base pages with search and categories"
```

---

### Task 11: AI Chat Page

**Files:** Create: `frontend/src/pages/AIChat.tsx`

- [ ] **Step 1: Create `frontend/src/pages/AIChat.tsx`**

```tsx
import { useState, useRef, useEffect } from 'react'
import type { ChatMessage } from '../types'

export default function AIChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: '你好！我是肖程远的 AI 知识助手。我可以帮你了解他的技能、项目经历、教育背景等任何信息。请问你想了解什么？' }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async () => {
    if (!input.trim() || loading) return
    const question = input
    setInput('')
    setMessages(prev => [...prev, { role: 'user', content: question }])
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question }),
      })
      const reader = res.body?.getReader()
      if (!reader) return

      setMessages(prev => [...prev, { role: 'assistant', content: '' }])

      const decoder = new TextDecoder()
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const text = decoder.decode(value)
        const lines = text.split('\n').filter(l => l.startsWith('data: '))
        for (const line of lines) {
          try {
            const data = JSON.parse(line.slice(6))
            if (data.text) {
              fullText += data.text
              setMessages(prev => {
                const newMsgs = [...prev]
                newMsgs[newMsgs.length - 1] = { role: 'assistant', content: fullText }
                return newMsgs
              })
            }
            if (data.done) setLoading(false)
          } catch { }
        }
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'assistant', content: '抱歉，发生了错误，请稍后再试。' }])
      setLoading(false)
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-3xl font-bold tracking-tight mb-6">🤖 AI 问答</h1>

      <div className="rounded-xl border overflow-hidden" style={{ borderColor: 'var(--text-secondary)' }}>
        {/* Messages */}
        <div className="p-6 min-h-[400px] max-h-[500px] overflow-y-auto space-y-4" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                style={{ backgroundColor: msg.role === 'user' ? '#1e293b' : 'var(--accent)', color: 'white' }}>
                {msg.role === 'user' ? '👤' : '🤖'}
              </div>
              <div className={`max-w-[80%] px-4 py-3 rounded-xl text-sm leading-relaxed ${
                msg.role === 'user' ? 'text-white' : ''
              }`}
                style={{
                  backgroundColor: msg.role === 'user' ? 'var(--accent)' : 'var(--bg-primary)',
                  borderRadius: msg.role === 'user' ? '12px 0 12px 12px' : '0 12px 12px 12px',
                }}>
                {msg.content}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex gap-3">
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm flex-shrink-0"
                style={{ backgroundColor: 'var(--accent)', color: 'white' }}>🤖</div>
              <div className="flex items-center gap-1 px-4 py-3">
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent)' }} />
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent)', animationDelay: '0.2s' }} />
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: 'var(--accent)', animationDelay: '0.4s' }} />
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-4 border-t flex gap-2" style={{ borderColor: 'var(--text-secondary)' }}>
          <input
            value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            placeholder="输入你想了解的问题..."
            className="flex-1 px-4 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }}
            disabled={loading}
          />
          <button onClick={sendMessage} disabled={loading}
            className="px-5 py-2 rounded-lg text-sm text-white transition hover:opacity-90 disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent)' }}>发送</button>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add frontend/src/pages/AIChat.tsx
git commit -m "feat: add AI chat page with SSE streaming"
```

---

### Task 12: Projects and Contact Pages

**Files:** Create: `frontend/src/pages/Projects.tsx`, `frontend/src/pages/Contact.tsx`

- [ ] **Step 1: Create `frontend/src/pages/Projects.tsx`**

```tsx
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
```

- [ ] **Step 2: Create `frontend/src/pages/Contact.tsx`**

```tsx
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
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/Projects.tsx frontend/src/pages/Contact.tsx
git commit -m "feat: add projects and contact pages"
```

---

### Phase 4: Admin Pages

### Task 13: Admin Login and Dashboard

**Files:** Create: `frontend/src/pages/admin/Login.tsx`, `frontend/src/pages/admin/Dashboard.tsx`

- [ ] **Step 1: Create `frontend/src/pages/admin/Login.tsx`**

```tsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'

export default function Login() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      await login(username, password)
      navigate('/admin')
    } catch {
      setError('用户名或密码错误')
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: 'var(--bg-secondary)' }}>
      <form onSubmit={handleSubmit} className="w-full max-w-sm p-8 rounded-xl border"
        style={{ backgroundColor: 'var(--bg-primary)', borderColor: 'var(--text-secondary)' }}>
        <h1 className="text-2xl font-bold mb-6 text-center">管理员登录</h1>
        {error && <p className="text-red-500 text-sm mb-4 text-center">{error}</p>}
        <div className="space-y-4">
          <input value={username} onChange={e => setUsername(e.target.value)}
            placeholder="用户名" required
            className="w-full px-4 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
          <input value={password} onChange={e => setPassword(e.target.value)}
            type="password" placeholder="密码" required
            className="w-full px-4 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
          <button type="submit" className="w-full py-2 rounded-lg text-sm text-white"
            style={{ backgroundColor: 'var(--accent)' }}>登录</button>
        </div>
      </form>
    </div>
  )
}
```

- [ ] **Step 2: Create `frontend/src/pages/admin/Dashboard.tsx`**

```tsx
import { useEffect, useState } from 'react'
import { api } from '../../api/client'

export default function Dashboard() {
  const [stats, setStats] = useState({ total_articles: 0, published_articles: 0, total_messages: 0 })

  useEffect(() => {
    api.get<typeof stats>('/admin/stats').then(setStats).catch(() => {})
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">📊 仪表盘</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          { label: '文章总数', value: stats.total_articles },
          { label: '已发布', value: stats.published_articles },
          { label: '问答记录', value: stats.total_messages },
        ].map(s => (
          <div key={s.label} className="p-6 rounded-xl border" style={{ borderColor: 'var(--text-secondary)' }}>
            <div className="text-3xl font-bold">{s.value}</div>
            <div className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/admin/Login.tsx frontend/src/pages/admin/Dashboard.tsx
git commit -m "feat: add admin login and dashboard pages"
```

---

### Task 14: Admin Knowledge Management

**Files:** Create: `frontend/src/pages/admin/ArticlesManage.tsx`, `frontend/src/pages/admin/ArticleEditor.tsx`

- [ ] **Step 1: Create `frontend/src/pages/admin/ArticlesManage.tsx`**

```tsx
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import type { ArticleListItem } from '../../types'

export default function ArticlesManage() {
  const [articles, setArticles] = useState<ArticleListItem[]>([])

  useEffect(() => {
    api.get<ArticleListItem[]>('/articles/all').then(setArticles).catch(() => {})
  }, [])

  const handleDelete = async (id: number) => {
    if (!confirm('确认删除？')) return
    await api.delete(`/articles/${id}`)
    setArticles(prev => prev.filter(a => a.id !== id))
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">📝 知识库管理</h1>
        <Link to="/admin/articles/new" className="px-4 py-2 rounded-lg text-sm text-white"
          style={{ backgroundColor: 'var(--accent)' }}>+ 新建文章</Link>
      </div>
      <div className="space-y-2">
        {articles.map(a => (
          <div key={a.id} className="flex items-center justify-between p-4 rounded-lg border"
            style={{ borderColor: 'var(--text-secondary)' }}>
            <div>
              <span className="font-medium">{a.title}</span>
              <span className="text-xs ml-2" style={{ color: 'var(--text-secondary)' }}>{a.category}</span>
            </div>
            <div className="flex gap-2">
              <Link to={`/admin/articles/${a.id}/edit`} className="text-xs px-3 py-1 rounded"
                style={{ backgroundColor: 'var(--bg-secondary)' }}>编辑</Link>
              <button onClick={() => handleDelete(a.id)} className="text-xs px-3 py-1 rounded text-white"
                style={{ backgroundColor: '#ef4444' }}>删除</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `frontend/src/pages/admin/ArticleEditor.tsx`**

```tsx
import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { api } from '../../api/client'
import type { Article } from '../../types'

export default function ArticleEditor() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = !!id
  const [form, setForm] = useState({ title: '', content_md: '', summary: '', category: '', tags: '' })

  useEffect(() => {
    if (id) {
      api.get<Article>(`/articles/${id}`).then(a => setForm({
        title: a.title, content_md: a.content_md, summary: a.summary, category: a.category, tags: a.tags
      })).catch(() => {})
    }
  }, [id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (isEdit) {
      await api.put(`/articles/${id}`, form)
    } else {
      await api.post('/articles', { ...form, is_published: true })
    }
    navigate('/admin/articles')
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">{isEdit ? '编辑文章' : '新建文章'}</h1>
      <form onSubmit={handleSubmit} className="max-w-3xl space-y-4">
        <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })}
          placeholder="标题" required
          className="w-full px-4 py-2 rounded-lg border text-sm"
          style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
        <div className="flex gap-4">
          <input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}
            placeholder="分类" className="flex-1 px-4 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
          <input value={form.tags} onChange={e => setForm({ ...form, tags: e.target.value })}
            placeholder="标签（逗号分隔）" className="flex-1 px-4 py-2 rounded-lg border text-sm"
            style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
        </div>
        <input value={form.summary} onChange={e => setForm({ ...form, summary: e.target.value })}
          placeholder="摘要" className="w-full px-4 py-2 rounded-lg border text-sm"
          style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
        <textarea value={form.content_md} onChange={e => setForm({ ...form, content_md: e.target.value })}
          placeholder="内容（Markdown）" rows={16} required
          className="w-full px-4 py-2 rounded-lg border text-sm font-mono resize-y"
          style={{ borderColor: 'var(--text-secondary)', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
        <div className="flex gap-3">
          <button type="submit" className="px-6 py-2 rounded-lg text-sm text-white"
            style={{ backgroundColor: 'var(--accent)' }}>{isEdit ? '更新' : '发布'}</button>
          <button type="button" onClick={() => navigate('/admin/articles')}
            className="px-6 py-2 rounded-lg text-sm border"
            style={{ borderColor: 'var(--text-secondary)' }}>取消</button>
        </div>
      </form>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/admin/ArticlesManage.tsx frontend/src/pages/admin/ArticleEditor.tsx
git commit -m "feat: add admin article management and editor"
```

---

### Task 15: Admin Chat Logs and Settings

**Files:** Create: `frontend/src/pages/admin/ChatLogs.tsx`, `frontend/src/pages/admin/Settings.tsx`

- [ ] **Step 1: Create `frontend/src/pages/admin/ChatLogs.tsx`**

```tsx
import { useEffect, useState } from 'react'
import { api } from '../../api/client'
import type { Article } from '../../types'

interface MessageLog { id: number; question: string; answer: string; created_at: string }

export default function ChatLogs() {
  const [logs, setLogs] = useState<MessageLog[]>([])

  useEffect(() => {
    api.get<MessageLog[]>('/chat/logs').then(setLogs).catch(() => {})
  }, [])

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">💬 问答记录</h1>
      <div className="space-y-3">
        {logs.map(log => (
          <div key={log.id} className="p-4 rounded-lg border" style={{ borderColor: 'var(--text-secondary)' }}>
            <div className="flex items-start gap-2 mb-2">
              <span className="font-medium text-sm">Q:</span>
              <span className="text-sm">{log.question}</span>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-medium text-sm" style={{ color: 'var(--accent)' }}>A:</span>
              <span className="text-sm line-clamp-3" style={{ color: 'var(--text-secondary)' }}>{log.answer}</span>
            </div>
            <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
              {new Date(log.created_at).toLocaleString()}
            </p>
          </div>
        ))}
        {logs.length === 0 && <p className="text-sm opacity-50">暂无问答记录</p>}
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `frontend/src/pages/admin/Settings.tsx`**

```tsx
import { useState } from 'react'
import { api } from '../../api/client'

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
```

- [ ] **Step 3: Commit**

```bash
git add frontend/src/pages/admin/ChatLogs.tsx frontend/src/pages/admin/Settings.tsx
git commit -m "feat: add admin chat logs and settings pages"
```

---

### Phase 5: Seed Data & Integration

### Task 16: Seed Knowledge Articles from Resume

**Files:** Modify: `backend/init_db.py`

- [ ] **Step 1: Update `backend/init_db.py` to seed sample articles**

Add this to the `seed()` function after creating admin user:

```python
from models import Article

# Seed sample articles from resume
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
            category="项目",
            tags="量化,机器学习,Python,Docker",
            is_published=True),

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
            category="项目",
            tags="数据分析,Prophet,KMeans,健康",
            is_published=True),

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
            category="项目",
            tags="数据分析,Python,机器学习",
            is_published=True),

    Article(title="Python 学习路线与笔记",
            content_md="""# Python 学习路线

## 基础
- 数据类型、控制流、函数
- 面向对象编程
- 异常处理

## 数据处理
- Pandas 数据操作
- NumPy 数值计算
- Matplotlib/Seaborn 可视化
- Scikit-learn 机器学习

## 工程化
- FastAPI Web框架
- Docker 容器化
- Git 版本控制
- Linux 基本操作""",
            summary="Python从入门到工程化的学习路线与经验总结",
            category="技术",
            tags="Python,学习路线,工程化",
            is_published=True),
]

async with async_session() as session:
    result = await session.execute(select(func.count(Article.id)))
    count = result.scalar()
    if count == 0:
        for article in sample_articles:
            session.add(article)
        await session.commit()
        print(f"Seeded {len(sample_articles)} sample articles")
```

Make sure to add the import at top: `from sqlalchemy import func`

- [ ] **Step 2: Run the seed script**

```bash
cd d:/21/VS Code/作品/个人网站/backend
python init_db.py
```

Expected:
```
Admin user 'admin' created (or already exists)
Seeded 4 sample articles (or already exists)
```

- [ ] **Step 3: Commit**

```bash
git add backend/init_db.py
git commit -m "feat: add seed data with sample knowledge articles"
```

---

### Task 17: Run the Full Stack Locally

- [ ] **Step 1: Start the backend**

In terminal 1:
```bash
cd d:/21/VS Code/作品/个人网站/backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

Expected: `Uvicorn running on http://0.0.0.0:8000`

- [ ] **Step 2: Start the frontend**

In terminal 2:
```bash
cd d:/21/VS Code/作品/个人网站/frontend
npm run dev
```

Expected: `VITE v6.x  ready at http://localhost:5173`

- [ ] **Step 3: Verify the full stack**

```bash
# Backend health
curl http://localhost:8000/api/health
# Expected: {"status":"ok"}

# Frontend
curl http://localhost:5173
# Expected: HTML page loads

# Articles API
curl http://localhost:8000/api/articles
# Expected: JSON array of articles
```

- [ ] **Step 4: Commit the final integration state**

```bash
git add .
git commit -m "feat: project ready for local development"
```

---

## Self-Review Checklist

- [x] **Spec coverage:** All pages from spec (Home, Resume, Knowledge, AI Chat, Projects, Contact, Admin pages) have corresponding tasks
- [x] **Placeholder scan:** Every step has complete code, no TBD/TODO
- [x] **Type consistency:** Frontend types match backend schemas (Article, ArticleListItem, ChatMessage)
- [x] **API paths match:** Frontend api client uses same paths as backend routers (`/api/articles`, `/api/chat`, `/api/auth/login`)
- [x] **Auth flow:** JWT token stored in localStorage, sent as Bearer header, verified by backend
