import asyncio
from database import init_db, async_session
from models import User
from auth.jwt import hash_password
from config import ADMIN_USERNAME, ADMIN_PASSWORD
from sqlalchemy import select


async def seed():
    await init_db()
    async with async_session() as session:
        result = await session.execute(
            select(User).where(User.username == ADMIN_USERNAME)
        )
        if not result.scalar_one_or_none():
            user = User(
                username=ADMIN_USERNAME, password_hash=hash_password(ADMIN_PASSWORD)
            )
            session.add(user)
            await session.commit()
            print(f"Admin user '{ADMIN_USERNAME}' created")
        else:
            print("Admin user already exists")


if __name__ == "__main__":
    asyncio.run(seed())
