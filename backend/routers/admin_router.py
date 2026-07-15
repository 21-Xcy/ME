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
