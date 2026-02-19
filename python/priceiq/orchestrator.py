#!/usr/bin/env python3
"""
AXIOM · PRICEIQ orchestrator.
Runs fundamental, technical, sentiment, and narrative agents; writes result to API server.
Usage: python orchestrator.py TICKER TIMEFRAME
"""

import sys
import json
import time
from pathlib import Path

# Add parent so we can import priceiq
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from priceiq.utils.price_cache import get_ohlcv, get_quote
from priceiq.agents.fundamental_agent import run as run_fundamental
from priceiq.agents.technical_agent import run as run_technical
from priceiq.agents.sentiment_agent import run as run_sentiment
from priceiq.agents.narrative_engine import run as run_narrative


def main():
    if len(sys.argv) < 3:
        print("Usage: python orchestrator.py TICKER TIMEFRAME", file=sys.stderr)
        sys.exit(1)
    ticker = sys.argv[1].upper()
    timeframe = sys.argv[2]

    period_map = {"1D": "1d", "1W": "5d", "1M": "1mo", "3M": "3mo", "6M": "6mo", "1Y": "1y", "5Y": "5y"}
    period = period_map.get(timeframe, "1mo")

    quote = get_quote(ticker)
    ohlcv_df = get_ohlcv(ticker, period)

    # Run agents
    t0 = time.perf_counter()
    fund = run_fundamental(ticker)
    t1 = time.perf_counter()
    tech = run_technical(ticker, ohlcv_df)
    t2 = time.perf_counter()
    sent = run_sentiment(ticker)
    t3 = time.perf_counter()
    nar = run_narrative(
        ticker,
        quote["price"],
        fund.get("data") or {},
        tech.get("data") or {},
        (sent.get("data") or {}).get("score", 0),
    )
    t4 = time.perf_counter()

    # Build payload for renderer
    ohlcv_list = []
    if ohlcv_df is not None and not ohlcv_df.empty:
        for _, row in ohlcv_df.iterrows():
            ohlcv_list.append({
                "time": str(row.get("time", "")),
                "open": float(row.get("open", 0)),
                "high": float(row.get("high", 0)),
                "low": float(row.get("low", 0)),
                "close": float(row.get("close", 0)),
                "volume": int(row.get("volume", 0)),
            })

    result = {
        "ticker": ticker,
        "companyName": quote["company_name"],
        "price": quote["price"],
        "change": quote["change"],
        "changePercent": quote["change_percent"],
        "marketOpen": quote["market_open"],
        "signal": "BUY",
        "entryPrice": quote["price"] * 0.98,
        "stopLoss": quote["price"] * 0.95,
        "target": quote["price"] * 1.06,
        "rrRatio": 2.0,
        "confidence": 75,
        "fundamentals": (fund.get("data") or {}),
        "rsi": (tech.get("data") or {}).get("rsi"),
        "macd": (tech.get("data") or {}).get("macd", []),
        "sentiment": (sent.get("data") or {}).get("score", 0),
        "news": (sent.get("data") or {}).get("news", []),
        "narrative": (nar.get("data") or {}),
        "agentStatus": {
            "fundamental": {"status": "COMPLETE", "duration": round(t1 - t0, 1)},
            "technical": {"status": "COMPLETE", "duration": round(t2 - t1, 1)},
            "sentiment": {"status": "COMPLETE", "duration": round(t3 - t2, 1)},
            "narrative": {"status": "COMPLETE", "duration": round(t4 - t3, 1)},
        },
        "ohlcv": ohlcv_list,
    }

    # Write to a file the API server can read, or POST to localhost:5174
    out_path = Path(__file__).resolve().parent / "last_result.json"
    with open(out_path, "w") as f:
        json.dump(result, f, indent=2)

    # Optionally POST to Flask API if running
    try:
        import urllib.request
        req = urllib.request.Request(
            "http://127.0.0.1:5174/result",
            data=json.dumps(result).encode(),
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        urllib.request.urlopen(req, timeout=2)
    except Exception:
        pass

    print(json.dumps({"ok": True, "ticker": ticker}))


if __name__ == "__main__":
    main()
