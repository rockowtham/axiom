"""AXIOM · TECHNICAL agent — RSI, MACD via pandas-ta."""

import pandas as pd
from typing import Dict, Any, List

try:
    import pandas_ta as ta
except ImportError:
    ta = None


def run(ticker: str, ohlcv: pd.DataFrame) -> Dict[str, Any]:
    """Compute RSI and MACD from OHLCV."""
    if ohlcv is None or ohlcv.empty or ta is None:
        return {"status": "COMPLETE", "data": {"rsi": None, "macd": []}}

    df = ohlcv.copy()
    if "close" not in df.columns and "Close" in df.columns:
        df["close"] = df["Close"]
    close = df["close"] if "close" in df.columns else df.iloc[:, 1]

    rsi_val = None
    try:
        rsi_series = ta.rsi(close, length=14)
        if rsi_series is not None and not rsi_series.empty:
            rsi_val = float(rsi_series.iloc[-1])
    except Exception:
        pass

    macd_list: List[Dict[str, float]] = []
    try:
        macd_df = ta.macd(close, fast=12, slow=26, signal=9)
        if macd_df is not None and not macd_df.empty:
            for i in range(min(20, len(macd_df))):
                row = macd_df.iloc[-(i + 1)]
                macd_list.append({
                    "macd": float(row.get("MACD_12_26_9", 0) or 0),
                    "signal": float(row.get("MACDs_12_26_9", 0) or 0),
                    "histogram": float(row.get("MACDh_12_26_9", 0) or 0),
                })
            macd_list.reverse()
    except Exception:
        pass

    return {
        "status": "COMPLETE",
        "data": {"rsi": rsi_val, "macd": macd_list},
    }
