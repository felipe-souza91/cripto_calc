from backend.foxbit.client import FoxbitClient


async def get_balances(client: FoxbitClient) -> list[dict]:
    data = await client.get("/v3/me/accounts")
    accounts = data.get("data", [])
    result = []
    for acc in accounts:
        available = float(acc.get("balance_available", 0) or 0)
        total = float(acc.get("balance", 0) or 0)
        if total > 0:
            result.append({
                "currency": acc.get("currency_symbol", ""),
                "available": available,
                "total": total,
            })
    return result


async def get_open_orders(client: FoxbitClient) -> list[dict]:
    data = await client.get("/v3/me/orders", params={"status": "ACTIVE", "pageSize": 50})
    return _normalize_orders(data.get("data", []))


async def get_order_history(client: FoxbitClient) -> list[dict]:
    data = await client.get(
        "/v3/me/orders",
        params={"status": "FILLED,CANCELLED", "pageSize": 50},
    )
    return _normalize_orders(data.get("data", []))


async def get_order(client: FoxbitClient, order_id: str) -> dict:
    data = await client.get(f"/v3/me/orders/{order_id}")
    orders = _normalize_orders(data.get("data", [data]))
    return orders[0] if orders else {}


async def cancel_order(client: FoxbitClient, order_id: str) -> dict:
    return await client.delete(f"/v3/me/orders/{order_id}")


async def place_order(client: FoxbitClient, payload: dict) -> dict:
    return await client.post("/v3/me/orders", body=payload)


def _normalize_orders(orders: list[dict]) -> list[dict]:
    result = []
    for o in orders:
        result.append({
            "id": o.get("id") or o.get("client_order_id", ""),
            "market": o.get("market_symbol", ""),
            "side": o.get("side", ""),
            "type": o.get("type", ""),
            "quantity": float(o.get("quantity", 0) or 0),
            "price": float(o.get("price", 0) or 0),
            "status": o.get("status", ""),
            "created_at": o.get("created_at", ""),
        })
    return result
