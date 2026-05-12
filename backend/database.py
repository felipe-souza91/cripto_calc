from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from backend.config import get_settings


def _make_engine():
    settings = get_settings()
    return create_async_engine(settings.database_url, echo=False)


engine = _make_engine()
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False)


class Base(DeclarativeBase):
    pass


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    async with AsyncSessionLocal() as session:
        yield session


async def init_db() -> None:
    from backend.models import UserConfig  # noqa: F401 — ensures table is registered

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    await _seed_defaults()


async def _seed_defaults() -> None:
    from sqlalchemy import select

    from backend.models import UserConfig

    settings = get_settings()
    defaults = {
        "fee_pct": str(settings.default_fee_pct),
        "profit_target_brl": str(settings.default_profit_target_brl),
    }

    async with AsyncSessionLocal() as session:
        for key, value in defaults.items():
            result = await session.execute(select(UserConfig).where(UserConfig.key == key))
            if result.scalar_one_or_none() is None:
                session.add(UserConfig(key=key, value=value))
        await session.commit()
