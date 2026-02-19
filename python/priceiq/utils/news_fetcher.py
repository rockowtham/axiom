"""News fetcher for sentiment. Uses placeholder when no API key."""

from typing import List


def fetch_news(ticker: str, limit: int = 10) -> List[dict]:
    """Fetch news headlines for ticker. Returns list of {headline, score, source, time}."""
    # Placeholder: real implementation would use news API (e.g. NewsAPI, Alpha Vantage)
    return [
        {"headline": f"{ticker} in focus as market weighs outlook", "score": -0.2, "source": "Reuters", "time": "2h ago"},
        {"headline": f"Analysts raise price target on {ticker}", "score": 0.4, "source": "Bloomberg", "time": "3h ago"},
    ][:limit]
