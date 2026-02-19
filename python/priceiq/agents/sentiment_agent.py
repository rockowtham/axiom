"""AXIOM · SENTIMENT agent — news sentiment via VADER."""

from typing import Dict, Any, List

try:
    from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
    _analyzer = SentimentIntensityAnalyzer()
except ImportError:
    _analyzer = None

from priceiq.utils.news_fetcher import fetch_news


def run(ticker: str) -> Dict[str, Any]:
    """Score news sentiment. Returns composite -1 to 1."""
    news = fetch_news(ticker, limit=10)
    if _analyzer is None:
        return {"status": "COMPLETE", "data": {"score": 0.0, "news": news}}

    scores = []
    for item in news:
        comp = _analyzer.polarity_scores(item.get("headline", ""))
        scores.append(comp["compound"])
        item["score"] = comp["compound"]

    avg = sum(scores) / len(scores) if scores else 0.0
    return {"status": "COMPLETE", "data": {"score": avg, "news": news}}
