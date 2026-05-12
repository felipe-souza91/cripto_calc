from backend.calculator.position import min_sell_price


def analyze_candles(candles: list) -> dict:
    """
    Analyze OHLCV candle data from Foxbit.
    Foxbit format: [timestamp, open, high, low, close, volume] — all as strings or numbers.
    """
    if not candles:
        return {}

    closes = [float(c[4]) for c in candles]
    highs = [float(c[2]) for c in candles]
    lows = [float(c[3]) for c in candles]

    current_price = closes[-1]
    high_60 = max(highs)
    low_60 = min(lows)
    avg_60 = sum(closes) / len(closes)
    variation_pct = (current_price - closes[0]) / closes[0] * 100 if closes[0] else 0

    # Suggested entry: 0.5% above the 60min low (buffer above support)
    suggested_buy = low_60 * 1.005

    return {
        "current_price": round(current_price, 2),
        "high_60min": round(high_60, 2),
        "low_60min": round(low_60, 2),
        "avg_60min": round(avg_60, 2),
        "variation_pct": round(variation_pct, 2),
        "suggested_buy_price": round(suggested_buy, 2),
    }


def compute_buy_suggestion(
    analysis: dict,
    market: str,
    qty: float,
    fee_pct: float,
    target_profit: float,
) -> dict:
    buy_price = analysis["suggested_buy_price"]
    suggested_sell = min_sell_price(qty, buy_price, target_profit, fee_pct)
    return {
        "market": market,
        **analysis,
        "suggested_sell_price": round(suggested_sell, 2),
        "fee_pct": fee_pct,
        "target_profit_brl": target_profit,
    }
