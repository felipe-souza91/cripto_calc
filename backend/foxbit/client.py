import hashlib
import hmac
import json
import time
from urllib.parse import urlencode

import httpx

from backend.config import get_settings


class FoxbitClient:
    def __init__(self) -> None:
        s = get_settings()
        self._key = s.foxbit_api_key
        self._secret = s.foxbit_api_secret.encode()
        self._base = s.foxbit_base_url
        self._http = httpx.AsyncClient(base_url=self._base, timeout=10.0)

    def _sign(self, method: str, path: str, query: str = "", body: str = "") -> dict:
        ts = str(int(time.time() * 1000))
        prehash = f"{ts}{method.upper()}{path}{query}{body}"
        sig = hmac.new(self._secret, prehash.encode(), hashlib.sha256).hexdigest()
        return {
            "X-FB-ACCESS-KEY": self._key,
            "X-FB-ACCESS-TIMESTAMP": ts,
            "X-FB-ACCESS-SIGNATURE": sig,
            "Content-Type": "application/json",
        }

    async def get(self, path: str, params: dict | None = None) -> dict:
        query = ("?" + urlencode(params)) if params else ""
        headers = self._sign("GET", path, query)
        resp = await self._http.get(path, params=params, headers=headers)
        resp.raise_for_status()
        return resp.json()

    async def get_public(self, path: str, params: dict | None = None) -> dict:
        resp = await self._http.get(path, params=params)
        resp.raise_for_status()
        return resp.json()

    async def post(self, path: str, body: dict) -> dict:
        raw = json.dumps(body, separators=(",", ":"))
        headers = self._sign("POST", path, body=raw)
        resp = await self._http.post(path, content=raw, headers=headers)
        resp.raise_for_status()
        return resp.json()

    async def delete(self, path: str, params: dict | None = None) -> dict:
        query = ("?" + urlencode(params)) if params else ""
        headers = self._sign("DELETE", path, query)
        resp = await self._http.delete(path, params=params, headers=headers)
        resp.raise_for_status()
        return resp.json()

    async def close(self) -> None:
        await self._http.aclose()
