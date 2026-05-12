from contextlib import asynccontextmanager
from pathlib import Path

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from backend.database import init_db
from backend.routers import account, calculator, config, orders


@asynccontextmanager
async def lifespan(app: FastAPI):
    await init_db()
    yield


app = FastAPI(title="Foxbit Trading Assistant", version="1.0.0", lifespan=lifespan)

app.include_router(account.router, prefix="/api/account", tags=["account"])
app.include_router(config.router, prefix="/api/config", tags=["config"])
app.include_router(calculator.router, prefix="/api/calculate", tags=["calculator"])
app.include_router(orders.router, prefix="/api/orders", tags=["orders"])

# Serve built React frontend — mount last so API routes take priority
_dist = Path(__file__).parent.parent / "frontend" / "dist"
if _dist.exists():
    app.mount("/", StaticFiles(directory=str(_dist), html=True), name="static")
