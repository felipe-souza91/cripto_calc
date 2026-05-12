from fastapi import APIRouter, Depends

from backend.foxbit.account import get_balances, get_open_orders, get_order_history
from backend.foxbit.client import FoxbitClient

router = APIRouter()


def get_client() -> FoxbitClient:
    return FoxbitClient()


@router.get("/balances")
async def balances(client: FoxbitClient = Depends(get_client)):
    return await get_balances(client)


@router.get("/orders/open")
async def open_orders(client: FoxbitClient = Depends(get_client)):
    return await get_open_orders(client)


@router.get("/orders/history")
async def order_history(client: FoxbitClient = Depends(get_client)):
    return await get_order_history(client)
