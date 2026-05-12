from datetime import datetime
from typing import Literal

from sqlalchemy import DateTime, String, func
from sqlalchemy.orm import Mapped, mapped_column
from pydantic import BaseModel

from backend.database import Base


# --- ORM ---

class UserConfig(Base):
    __tablename__ = "user_config"

    key: Mapped[str] = mapped_column(String(64), primary_key=True)
    value: Mapped[str] = mapped_column(String(256))
    updated_at: Mapped[datetime] = mapped_column(
        DateTime, default=func.now(), onupdate=func.now()
    )


# --- Pydantic schemas ---

class ConfigResponse(BaseModel):
    fee_pct: float
    profit_target_brl: float


class ConfigUpdateRequest(BaseModel):
    fee_pct: float | None = None
    profit_target_brl: float | None = None


class PositionCalcRequest(BaseModel):
    asset: str
    quantity: float
    avg_buy_price: float
    target_profit: float | None = None
    fee_pct: float | None = None


class RebuyScenario(BaseModel):
    sell_now_price: float
    target_rebuy_price: float
    expected_recovery_price: float
    drop_pct: float
    gain_needed_pct: float


class PositionCalcResponse(BaseModel):
    asset: str
    quantity: float
    avg_buy_price: float
    fee_pct: float
    target_profit: float
    break_even_price: float
    min_sell_price: float
    rebuy_scenario: RebuyScenario | None = None


class PlaceOrderRequest(BaseModel):
    market_symbol: str
    side: Literal["BUY", "SELL"]
    type: Literal["LIMIT", "MARKET"]
    quantity: str
    price: str | None = None


class SuggestionResponse(BaseModel):
    market: str
    current_price: float
    high_60min: float
    low_60min: float
    avg_60min: float
    variation_pct: float
    suggested_buy_price: float
    suggested_sell_price: float
    fee_pct: float
    target_profit_brl: float
