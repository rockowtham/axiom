"""Trade signal model."""

from dataclasses import dataclass
from typing import Optional


@dataclass
class TradeSignal:
    direction: str  # BUY | SELL | HOLD
    entry_price: Optional[float] = None
    stop_loss: Optional[float] = None
    target: Optional[float] = None
    rr_ratio: Optional[float] = None
    confidence: Optional[float] = None
