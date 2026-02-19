"""Result models for AXIOM · PRICEIQ agents."""

from dataclasses import dataclass, field
from typing import Optional


@dataclass
class AgentResult:
    name: str
    status: str  # COMPLETE | RUNNING | IDLE | ERROR
    duration: Optional[float] = None
    data: dict = field(default_factory=dict)


@dataclass
class Signal:
    direction: str  # BUY | SELL | HOLD
    entry_price: Optional[float] = None
    stop_loss: Optional[float] = None
    target: Optional[float] = None
    rr_ratio: Optional[float] = None
    confidence: Optional[float] = None
