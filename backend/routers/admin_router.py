from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from database import get_db
from models import User, Article, Message, VisitorUser, VisitorMessage
from schemas import (
    VisitorMessageUpdate,
    AdminReplyUpdate,
)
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


# === 访客用户管理 ===

@router.get("/visitors")
async def get_visitors(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """获取所有访客用户列表"""
    result = await db.execute(
        select(VisitorUser).order_by(desc(VisitorUser.created_at)).limit(100)
    )
    visitors = result.scalars().all()
    return [
        {
            "id": v.id,
            "username": v.username,
            "job_position": v.job_position,
            "contact": v.contact,
            "created_at": v.created_at.isoformat() if v.created_at else None,
        }
        for v in visitors
    ]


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

    # 获取该访客的 AI 对话记录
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
        "created_at": visitor.created_at.isoformat() if visitor.created_at else None,
        "chat_logs": [
            {
                "id": m.id,
                "question": m.question,
                "answer": m.answer,
                "is_unanswered": m.is_unanswered,
                "created_at": m.created_at.isoformat() if m.created_at else None,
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
                "created_at": m.created_at.isoformat() if m.created_at else None,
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
