from fastapi import APIRouter, Depends, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from backend.calculator import position as pos_calc
from backend.calculator import suggestions as sug_calc
from backend.database import get_db
from backend.foxbit.client import FoxbitClient
from backend.foxbit import market as fox_market
from backend.models import (
    PositionCalcRequest,
    PositionCalcResponse,
    RebuyScenario,
    SuggestionResponse,
    UserConfig,
)

router = APIRouter()


def get_client() -> FoxbitClient:
    return FoxbitClient()


async def _load_defaults(db: AsyncSession) -> tuple[float, float]:
    rows = (await db.execute(select(UserConfig))).scalars().all()
    cfg = {r.key: float(r.value) for r in rows}
    return cfg.get("fee_pct", 0.5), cfg.get("profit_target_brl", 100.0)


@router.post("/position", response_model=PositionCalcResponse)
async def calculate_position(
    body: PositionCalcRequest,
    db: AsyncSession = Depends(get_db),
    client: FoxbitClient = Depends(get_client),
):
    default_fee, default_profit = await _load_defaults(db)
    fee = body.fee_pct if body.fee_pct is not None else default_fee
    profit = body.target_profit if body.target_profit is not None else default_profit

    breakeven = pos_calc.break_even_price(body.quantity, body.avg_buy_price, fee)
    min_sell = pos_calc.min_sell_price(body.quantity, body.avg_buy_price, profit, fee)

    rebuy = None
    try:
        market_symbol = f"{body.asset.upper()}BRL"
        current_price = await fox_market.get_current_price(client, market_symbol)
        rebuy_data = pos_calc.rebuy_scenario(
            body.quantity, body.avg_buy_price, current_price, profit, fee
        )
        if rebuy_data.get("viable"):
            rebuy = RebuyScenario(
                sell_now_price=rebuy_data["sell_now_price"],
                target_rebuy_price=rebuy_data["target_rebuy_price"],
                expected_recovery_price=rebuy_data["expected_recovery_price"],
                drop_pct=rebuy_data["drop_pct"],
                gain_needed_pct=rebuy_data["gain_needed_pct"],
            )
    except Exception:
        pass

    return PositionCalcResponse(
        asset=body.asset.upper(),
        quantity=body.quantity,
        avg_buy_price=body.avg_buy_price,
        fee_pct=fee,
        target_profit=profit,
        break_even_price=round(breakeven, 2),
        min_sell_price=round(min_sell, 2),
        rebuy_scenario=rebuy,
    )


@router.get("/suggestion", response_model=SuggestionResponse)
async def buy_suggestion(
    market: str = Query(..., description="Ex: ETHBRL"),
    qty: float = Query(0.001, description="Quantidade a comprar"),
    db: AsyncSession = Depends(get_db),
    client: FoxbitClient = Depends(get_client),
):
    default_fee, default_profit = await _load_defaults(db)
    candles = await fox_market.get_candles(client, market.upper(), minutes=60)
    analysis = sug_calc.analyze_candles(candles)
    result = sug_calc.compute_buy_suggestion(analysis, market.upper(), qty, default_fee, default_profit)
    return SuggestionResponse(**result)
