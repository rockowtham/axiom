"""Price and OHLCV cache using yfinance."""

import yfinance as yf
import pandas as pd
from typing import Optional


def get_ohlcv(ticker: str, period: str = "1mo") -> Optional[pd.DataFrame]:
    """Fetch OHLCV for ticker. period: 1d, 5d, 1mo, 3mo, 6mo, 1y, 5y."""
    try:
        t = yf.Ticker(ticker)
        df = t.history(period=period)
        if df is None or df.empty:
            return None
        df = df.reset_index()
        df["time"] = df["Date"].dt.strftime("%Y-%m-%d")
        return df[["time", "Open", "High", "Low", "Close", "Volume"]].rename(
            columns={
                "Open": "open",
                "High": "high",
                "Low": "low",
                "Close": "close",
                "Volume": "volume",
            }
        )
    except Exception:
        return None


def get_quote(ticker: str) -> dict:
    """Get current quote (price, change, etc.)."""
    try:
        t = yf.Ticker(ticker)
        info = t.info
        hist = t.history(period="5d")
        if hist is not None and not hist.empty:
            close = float(hist["Close"].iloc[-1])
            prev = float(hist["Close"].iloc[-2]) if len(hist) > 1 else close
            change = close - prev
            change_pct = (change / prev * 100) if prev else 0
        else:
            close = info.get("currentPrice") or info.get("regularMarketPrice") or 0
            change = info.get("regularMarketChange") or 0
            change_pct = info.get("regularMarketChangePercent") or 0
        return {
            "price": close,
            "change": change,
            "change_percent": change_pct,
            "company_name": info.get("shortName") or info.get("longName") or ticker,
            "market_open": info.get("marketState") == "REGULAR",
        }
    except Exception:
        return {"price": 0, "change": 0, "change_percent": 0, "company_name": ticker, "market_open": False}
