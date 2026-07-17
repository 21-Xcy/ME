from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from database import init_db
from routers.auth_router import router as auth_router
from routers.articles_router import router as articles_router
from routers.chat_router import router as chat_router
from routers.admin_router import router as admin_router
from routers.site_router import router as site_router
from routers.visitor_router import router as visitor_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="Personal Knowledge Base API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(auth_router)
app.include_router(articles_router)
app.include_router(chat_router)
app.include_router(admin_router)
app.include_router(site_router)
app.include_router(visitor_router)


@app.get("/api/health")
async def health():
    return {"status": "ok"}
