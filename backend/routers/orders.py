from fastapi import APIRouter, Depends

from backend.foxbit import account as fox_account
from backend.foxbit.client import FoxbitClient
from backend.models import PlaceOrderRequest

router = APIRouter()


def get_client() -> FoxbitClient:
    return FoxbitClient()


@router.post("")
async def place_order(body: PlaceOrderRequest, client: FoxbitClient = Depends(get_client)):
    payload = {
        "market_symbol": body.market_symbol,
        "side": body.side,
        "type": body.type,
        "quantity": body.quantity,
    }
    if body.price is not None:
        payload["price"] = body.price
    return await fox_account.place_order(client, payload)


@router.delete("/{order_id}")
async def cancel_order(order_id: str, client: FoxbitClient = Depends(get_client)):
    return await fox_account.cancel_order(client, order_id)


@router.get("/{order_id}")
async def get_order(order_id: str, client: FoxbitClient = Depends(get_client)):
    return await fox_account.get_order(client, order_id)
