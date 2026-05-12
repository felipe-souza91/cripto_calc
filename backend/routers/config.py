from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.database import get_db
from backend.models import ConfigResponse, ConfigUpdateRequest, UserConfig

router = APIRouter()


@router.get("", response_model=ConfigResponse)
async def get_config(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(UserConfig))).scalars().all()
    cfg = {r.key: float(r.value) for r in rows}
    return ConfigResponse(
        fee_pct=cfg.get("fee_pct", 0.5),
        profit_target_brl=cfg.get("profit_target_brl", 100.0),
    )


@router.put("", response_model=ConfigResponse)
async def update_config(body: ConfigUpdateRequest, db: AsyncSession = Depends(get_db)):
    updates = {}
    if body.fee_pct is not None:
        updates["fee_pct"] = str(body.fee_pct)
    if body.profit_target_brl is not None:
        updates["profit_target_brl"] = str(body.profit_target_brl)

    for key, value in updates.items():
        result = await db.execute(select(UserConfig).where(UserConfig.key == key))
        row = result.scalar_one_or_none()
        if row:
            row.value = value
        else:
            db.add(UserConfig(key=key, value=value))

    await db.commit()
    return await get_config(db)
