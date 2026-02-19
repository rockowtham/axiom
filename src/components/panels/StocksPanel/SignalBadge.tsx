import type { PriceIQResult } from '@/hooks/usePriceIQ'

export function SignalBadge({ data }: { data: PriceIQResult }) {
  const signal = data.signal
  const bg =
    signal === 'BUY'
      ? 'var(--axiom-positive)'
      : signal === 'SELL'
        ? 'var(--axiom-negative)'
        : 'var(--axiom-warning)'
  const label = signal === 'BUY' ? '▲ BUY' : signal === 'SELL' ? '▼ SELL' : '◆ HOLD'

  return (
    <div className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4">
      <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-[var(--axiom-text-muted)]">
        AXIOM TRADE SIGNAL
      </p>
      <div
        className="rounded px-3 py-2 text-center text-lg font-bold text-white"
        style={{ backgroundColor: bg }}
      >
        {label}
      </div>
      {(data.entryPrice ?? data.target) != null && (
        <div className="mt-3 space-y-1 text-xs text-[var(--axiom-text-secondary)]">
          {data.entryPrice != null && <div>Entry: ${data.entryPrice.toFixed(2)}</div>}
          {data.stopLoss != null && <div>Stop: ${data.stopLoss.toFixed(2)}</div>}
          {data.target != null && <div>Target: ${data.target.toFixed(2)}</div>}
          {data.rrRatio != null && <div>R:R {data.rrRatio.toFixed(1)}</div>}
        </div>
      )}
      {data.confidence != null && (
        <div className="mt-3">
          <p className="mb-1 font-mono text-[10px] text-[var(--axiom-text-muted)]">
            AXIOM Signal Confidence
          </p>
          <div className="flex items-center gap-2">
            <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--axiom-bg)]">
              <div
                className="h-full rounded-full bg-[var(--axiom-accent)]"
                style={{ width: `${data.confidence}%` }}
              />
            </div>
            <span className="text-xs font-medium text-[var(--axiom-text)]">
              {data.confidence}%
            </span>
          </div>
        </div>
      )}
    </div>
  )
}
