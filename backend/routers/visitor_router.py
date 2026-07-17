import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from database import get_db
from models import VisitorUser, VisitorMessage
from schemas import (
    VisitorLoginRequest, VisitorLoginResponse,
    VisitorMessageCreate, VisitorMessageResponse,
)

router = APIRouter(prefix="/api/visitor", tags=["visitor"])


@router.post("/login", response_model=VisitorLoginResponse)
async def visitor_login(req: VisitorLoginRequest, db: AsyncSession = Depends(get_db)):
    """访客登录：创建新访客记录或更新已有。用户名和招聘岗位至少填一个即可。"""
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

    # 创建新访客记录（允许重复，每次登录都是新用户）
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
