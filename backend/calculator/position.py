def min_sell_price(qty: float, avg_buy: float, target_profit: float, fee_pct: float) -> float:
    """
    Minimum sell price to cover exchange fee and achieve target net profit.

    net = qty * sell * (1 - fee) - qty * avg_buy >= target_profit
    => sell = (qty * avg_buy + target_profit) / (qty * (1 - fee))
    """
    fee = fee_pct / 100
    return (qty * avg_buy + target_profit) / (qty * (1 - fee))


def break_even_price(qty: float, avg_buy: float, fee_pct: float) -> float:
    return min_sell_price(qty, avg_buy, 0.0, fee_pct)


def rebuy_scenario(
    qty: float,
    avg_buy: float,
    current_price: float,
    target_profit: float,
    fee_pct: float,
) -> dict:
    """
    Calculate the optimal rebuy scenario:
    Sell now at market → rebuy at lower price → hold until recovery covers fees + profit.

    Finds the maximum drop worth waiting for, i.e. the rebuy price where the
    recovery sell price equals the current market price (break-even on the maneuver).

    max_rebuy = (qty*(1-fee)*current - target_profit) / (qty*(1+fee))
    """
    fee = fee_pct / 100
    max_rebuy = (qty * (1 - fee) * current_price - target_profit) / (qty * (1 + fee))

    if max_rebuy <= 0:
        return {
            "sell_now_price": round(current_price, 2),
            "target_rebuy_price": None,
            "expected_recovery_price": None,
            "drop_pct": None,
            "gain_needed_pct": None,
            "viable": False,
        }

    drop_pct = (current_price - max_rebuy) / current_price * 100
    effective_cost_after_rebuy = max_rebuy * (1 + fee)
    recovery = min_sell_price(qty, effective_cost_after_rebuy, target_profit, fee_pct)
    gain_pct = (recovery - max_rebuy) / max_rebuy * 100

    return {
        "sell_now_price": round(current_price, 2),
        "target_rebuy_price": round(max_rebuy, 2),
        "expected_recovery_price": round(recovery, 2),
        "drop_pct": round(drop_pct, 2),
        "gain_needed_pct": round(gain_pct, 2),
        "viable": True,
    }
