"""AXIOM · FUNDAMENTAL agent — fundamental data via yfinance."""

import yfinance as yf
from typing import Dict, Any


def run(ticker: str) -> Dict[str, Any]:
    """Fetch fundamental metrics for ticker."""
    try:
        t = yf.Ticker(ticker)
        info = t.info
        return {
            "status": "COMPLETE",
            "data": {
                "pe": info.get("trailingPE"),
                "eps": info.get("trailingEps"),
                "revenue": _fmt_big(info.get("totalRevenue")),
                "marketCap": _fmt_big(info.get("marketCap")),
                "high52w": info.get("fiftyTwoWeekHigh"),
                "low52w": info.get("fiftyTwoWeekLow"),
                "avgVolume": info.get("averageVolume"),
                "beta": info.get("beta"),
                "dividend": info.get("dividendRate"),
            },
        }
    except Exception as e:
        return {"status": "ERROR", "error": str(e), "data": {}}


def _fmt_big(v) -> str:
    if v is None:
        return "—"
    if v >= 1e12:
        return f"{v / 1e12:.1f}T"
    if v >= 1e9:
        return f"{v / 1e9:.1f}B"
    if v >= 1e6:
        return f"{v / 1e6:.1f}M"
    return str(v)
