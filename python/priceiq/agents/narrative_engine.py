"""AXIOM · NARRATIVE engine — LLM-based price justification (placeholder)."""

from typing import Dict, Any


def run(ticker: str, price: float, fundamentals: dict, technical: dict, sentiment: float) -> Dict[str, Any]:
    """Generate narrative. In production would call OpenAI/Anthropic."""
    return {
        "status": "COMPLETE",
        "data": {
            "justification": f"Current price ${price:.2f} reflects fundamentals and technical setup.",
            "bullish": ["Strong balance sheet", "Earnings momentum", "Sector tailwinds"],
            "bearish": ["Valuation premium", "Macro risks"],
            "synthesis": "Quality name; watch next earnings for catalyst.",
            "verdict": "JUSTIFIED",
        },
    }
