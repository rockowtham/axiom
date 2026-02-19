import type { PriceIQResult } from '@/hooks/usePriceIQ'

export function NarrativeEngine({ data }: { data: PriceIQResult }) {
  const n = data.narrative || {
    justification: 'Current price reflects strong fundamentals and technical support.',
    bullish: ['Earnings beat', 'Buyback program', 'Services growth'],
    bearish: ['Valuation premium', 'China exposure'],
    synthesis: 'Quality name with justified premium. Watch next earnings.',
    verdict: 'JUSTIFIED' as const,
  }

  const verdictColor =
    n.verdict === 'JUSTIFIED'
      ? 'var(--axiom-positive)'
      : n.verdict === 'OVERVALUED'
        ? 'var(--axiom-negative)'
        : 'var(--axiom-warning)'

  return (
    <div
      className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4"
      style={{ borderLeftWidth: 3, borderLeftColor: 'var(--axiom-accent)' }}
    >
      <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[var(--axiom-text-muted)]">
        AXIOM · PRICEIQ — WHY THIS PRICE?
      </p>
      <h3 className="mb-3 text-sm font-semibold text-[var(--axiom-text)]">
        📊 AXIOM Price Driver Analysis — {data.ticker} ${data.price.toFixed(2)}
      </h3>
      <div className="space-y-3 text-xs">
        <div>
          <p className="mb-1 font-medium text-[var(--axiom-text-muted)]">
            Current Price Justification:
          </p>
          <p className="text-[var(--axiom-text)]">{n.justification}</p>
        </div>
        <div>
          <p className="mb-1 font-medium text-[var(--axiom-positive)]">▲ AXIOM Bullish Drivers:</p>
          <ul className="list-inside list-disc space-y-0.5 text-[var(--axiom-text)]">
            {n.bullish.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-1 font-medium text-[var(--axiom-negative)]">▼ AXIOM Bearish Risks:</p>
          <ul className="list-inside list-disc space-y-0.5 text-[var(--axiom-text)]">
            {n.bearish.map((d, i) => (
              <li key={i}>{d}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-1 font-medium text-[var(--axiom-text-muted)]">💡 AXIOM Synthesis:</p>
          <p className="text-[var(--axiom-text)]">{n.synthesis}</p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="rounded px-2 py-0.5 text-xs font-medium text-white"
            style={{ backgroundColor: verdictColor }}
          >
            {n.verdict}
          </span>
        </div>
      </div>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="rounded border border-[var(--axiom-border)] px-2 py-1 text-xs text-[var(--axiom-text-secondary)] hover:bg-white/5"
        >
          🔄 Regenerate via AXIOM
        </button>
        <button
          type="button"
          className="rounded border border-[var(--axiom-border)] px-2 py-1 text-xs text-[var(--axiom-text-secondary)] hover:bg-white/5"
        >
          📋 Copy
        </button>
        <button
          type="button"
          className="rounded border border-[var(--axiom-border)] px-2 py-1 text-xs text-[var(--axiom-text-secondary)] hover:bg-white/5"
        >
          💾 Save to AXIOM · NOTES
        </button>
      </div>
    </div>
  )
}
