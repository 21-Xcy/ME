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
    is_unanswered: bool = False
    created_at: datetime

    class Config:
        from_attributes = True


# === Visitor / Public Login ===

class VisitorLoginRequest(BaseModel):
    username: Optional[str] = None
    job_position: Optional[str] = None
    contact: Optional[str] = None
    session_token: Optional[str] = None


class VisitorLoginResponse(BaseModel):
    session_token: str
    username: Optional[str] = None
    job_position: Optional[str] = None
    contact: Optional[str] = None
    id: int


class VisitorMessageCreate(BaseModel):
    message: str
    session_token: str


class VisitorMessageResponse(BaseModel):
    id: int
    visitor_id: int
    username: Optional[str] = None
    message: str
    admin_reply: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class VisitorMessageUpdate(BaseModel):
    message: Optional[str] = None


class AdminReplyUpdate(BaseModel):
    admin_reply: str
