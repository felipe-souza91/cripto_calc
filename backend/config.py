from functools import lru_cache
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    foxbit_api_key: str = ""
    foxbit_api_secret: str = ""
    foxbit_base_url: str = "https://api.crypto.foxbit.marlim.co"
    default_fee_pct: float = 0.5
    default_profit_target_brl: float = 100.0
    database_url: str = "sqlite+aiosqlite:///./cripto_calc.db"

    class Config:
        env_file = ".env"


@lru_cache
def get_settings() -> Settings:
    return Settings()
