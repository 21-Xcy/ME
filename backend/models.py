from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, DateTime, Float
from database import Base


class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True)
    password_hash = Column(String(255))


class Article(Base):
    __tablename__ = "articles"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), index=True)
    content_md = Column(Text)
    summary = Column(String(500))
    category = Column(String(50), default="general")
    tags = Column(String(200), default="")
    is_published = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class Message(Base):
    __tablename__ = "messages"
    id = Column(Integer, primary_key=True, index=True)
    session_id = Column(String(100), index=True)
    question = Column(Text)
    answer = Column(Text)
    is_unanswered = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class Visitor(Base):
    __tablename__ = "visitors"
    id = Column(Integer, primary_key=True, index=True)
    ip = Column(String(50))
    page = Column(String(100))
    user_agent = Column(String(500))
    visit_time = Column(DateTime, default=datetime.utcnow)


class SiteSetting(Base):
    __tablename__ = "site_settings"
    id = Column(Integer, primary_key=True, index=True)
    key = Column(String(100), unique=True, index=True)
    value = Column(Text)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)


class VisitorUser(Base):
    """访客用户（无需密码的公开登录）"""
    __tablename__ = "visitor_users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), nullable=True)
    job_position = Column(String(100), nullable=True)
    contact = Column(String(200), nullable=True)
    session_token = Column(String(100), unique=True, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class VisitorMessage(Base):
    """访客留言"""
    __tablename__ = "visitor_messages"
    id = Column(Integer, primary_key=True, index=True)
    visitor_id = Column(Integer, nullable=False)
    username = Column(String(50), nullable=True)
    message = Column(Text)
    admin_reply = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
