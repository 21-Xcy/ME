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
    result = await db.execute(
        select(Article.category).distinct().where(Article.is_published == True)
    )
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
