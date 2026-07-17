import json
import uuid
from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import Message, User, SiteSetting
from schemas import ChatRequest
from services.search_service import search_knowledge, load_knowledge_base_md
from services.ai_service import ask_llm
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
    # Always load full knowledge base as primary context
    kb_content = load_knowledge_base_md()
    # Also search articles for supplementary context
    articles = await search_knowledge(req.question, db)
    article_context = format_context(articles)

    context = f"【个人知识库】\n{kb_content}"
    if article_context and article_context != "暂无相关背景信息。":
        context += f"\n\n【补充资料】\n{article_context}"

    # Check for dynamically-set API key
    api_key_result = await db.execute(
        select(SiteSetting).where(SiteSetting.key == "llm_api_key")
    )
    api_key_setting = api_key_result.scalar_one_or_none()
    api_key_override = api_key_setting.value if api_key_setting else None

    async def generate():
        full_answer = ""
        async for chunk in ask_llm(req.question, context, api_key_override=api_key_override):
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
