from pathlib import Path
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, or_
from models import Article
from typing import List


def load_knowledge_base_md() -> str:
    """Load the knowledge base markdown file from disk."""
    kb_path = Path(__file__).parent.parent.parent / "知识库" / "知识库.md"
    if kb_path.exists():
        return kb_path.read_text(encoding="utf-8")
    return "暂无知识库内容。"


async def search_knowledge(query: str, db: AsyncSession, limit: int = 5) -> List[Article]:
    if not query.strip():
        return []
    # Use each character as a keyword for Chinese text matching
    keywords = list(query.strip().replace("?", "").replace("？", "").replace(" ", ""))
    # Also try the full query as a phrase
    conditions = [Article.is_published == True]
    conditions.append(
        or_(
            Article.title.ilike(f"%{query.strip()}%"),
            Article.summary.ilike(f"%{query.strip()}%"),
            Article.content_md.ilike(f"%{query.strip()}%"),
        )
    )
    stmt = select(Article).where(*conditions).limit(limit)
    result = await db.execute(stmt)
    articles = list(result.scalars().all())

    # If no results with full phrase, try character-level
    if not articles and len(keywords) > 1:
        char_conditions = [Article.is_published == True]
        for kw in keywords[:10]:  # limit to first 10 chars
            char_conditions.append(
                or_(
                    Article.title.ilike(f"%{kw}%"),
                    Article.summary.ilike(f"%{kw}%"),
                    Article.content_md.ilike(f"%{kw}%"),
                )
            )
        stmt2 = select(Article).where(*char_conditions).limit(limit)
        result2 = await db.execute(stmt2)
        articles = list(result2.scalars().all())

    return articles
