from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from database import get_db
from models import SiteSetting, User
from auth.jwt import get_current_user
from pydantic import BaseModel
from typing import Dict, Optional

router = APIRouter(prefix="/api/site", tags=["site"])


class SettingUpdate(BaseModel):
    key: str
    value: str


class SettingsBatchUpdate(BaseModel):
    settings: Dict[str, str]


@router.get("/settings")
async def get_all_settings(db: AsyncSession = Depends(get_db)):
    """Get all site settings (public, no auth required)."""
    result = await db.execute(select(SiteSetting))
    rows = result.scalars().all()
    return {row.key: row.value for row in rows}


@router.get("/settings/{key}")
async def get_setting(key: str, db: AsyncSession = Depends(get_db)):
    """Get a single site setting by key (public)."""
    result = await db.execute(select(SiteSetting).where(SiteSetting.key == key))
    setting = result.scalar_one_or_none()
    if not setting:
        raise HTTPException(status_code=404, detail="Setting not found")
    return {setting.key: setting.value}


@router.put("/settings")
async def update_settings(
    data: SettingsBatchUpdate,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Update site settings (admin only)."""
    for key, value in data.settings.items():
        result = await db.execute(select(SiteSetting).where(SiteSetting.key == key))
        setting = result.scalar_one_or_none()
        if setting:
            setting.value = value
        else:
            setting = SiteSetting(key=key, value=value)
            db.add(setting)
    await db.commit()
    return {"message": "Settings updated"}


@router.delete("/settings/{key}")
async def delete_setting(
    key: str,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    """Delete a site setting (admin only)."""
    result = await db.execute(select(SiteSetting).where(SiteSetting.key == key))
    setting = result.scalar_one_or_none()
    if not setting:
        raise HTTPException(status_code=404, detail="Setting not found")
    await db.delete(setting)
    await db.commit()
    return {"message": "Setting deleted"}
