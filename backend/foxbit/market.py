import time

from backend.foxbit.client import FoxbitClient


async def get_ticker(client: FoxbitClient, market_symbol: str) -> dict:
    data = await client.get_public(f"/v3/markets/{market_symbol}/ticker")
    ticker = data.get("data", data)
    return {
        "market": market_symbol,
        "last": float(ticker.get("last_price", 0) or 0),
        "bid": float(ticker.get("best_bid_price", 0) or 0),
        "ask": float(ticker.get("best_ask_price", 0) or 0),
        "high_24h": float(ticker.get("high", 0) or 0),
        "low_24h": float(ticker.get("low", 0) or 0),
        "volume_24h": float(ticker.get("volume", 0) or 0),
    }


async def get_candles(
    client: FoxbitClient,
    market_symbol: str,
    interval: str = "1m",
    minutes: int = 60,
) -> list[list]:
    end_ms = int(time.time() * 1000)
    start_ms = end_ms - minutes * 60 * 1000
    data = await client.get_public(
        f"/v3/markets/{market_symbol}/candles",
        params={"interval": interval, "start_time": start_ms, "end_time": end_ms},
    )
    # Foxbit returns candles as list of [ts, open, high, low, close, volume]
    return data.get("data", [])


async def get_current_price(client: FoxbitClient, market_symbol: str) -> float:
    ticker = await get_ticker(client, market_symbol)
    return ticker["last"]
