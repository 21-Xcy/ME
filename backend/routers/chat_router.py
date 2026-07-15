import json
import uuid
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import Message, User
from schemas import ChatRequest
from services.search_service import search_knowledge
from services.ai_service import ask_claude
from auth.jwt import get_current_user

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
        msg = Message(session_id=session_id, question=req.question, answer=full_answer)
        db.add(msg)
        await db.commit()

    return StreamingResponse(generate(), media_type="text/event-stream")


@router.get("/logs")
async def get_logs(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    result = await db.execute(select(Message).order_by(Message.created_at.desc()).limit(100))
    return result.scalars().all()
