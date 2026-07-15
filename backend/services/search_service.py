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
