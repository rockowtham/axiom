import type { PriceIQResult } from '@/hooks/usePriceIQ'

export function PriceHeader({ data }: { data: PriceIQResult }) {
  const isPositive = data.change >= 0
  const color = isPositive ? 'var(--axiom-positive)' : 'var(--axiom-negative)'

  return (
    <div className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4">
      <div className="flex items-center gap-2">
        <span className="text-base font-bold text-[var(--axiom-text)]">{data.companyName}</span>
        <span className="rounded bg-[var(--axiom-border)] px-1.5 py-0.5 text-xs font-mono text-[var(--axiom-text-secondary)]">
          {data.ticker}
        </span>
      </div>
      <div className="mt-2 text-[32px] font-bold text-white">{data.price.toFixed(2)}</div>
      <div className="mt-1 flex items-center gap-2">
        <span style={{ color }}>
          {isPositive ? '+' : ''}${Math.abs(data.change).toFixed(2)} ({isPositive ? '+' : ''}
          {data.changePercent.toFixed(1)}%)
        </span>
        <span
          className="rounded-full px-2 py-0.5 text-xs font-medium"
          style={{
            backgroundColor: data.marketOpen ? 'var(--axiom-positive)' : 'var(--axiom-muted)',
            color: 'white',
          }}
        >
          ● {data.marketOpen ? 'MARKET OPEN' : 'MARKET CLOSED'}
        </span>
      </div>
      <p className="mt-2 text-[10px] text-[var(--axiom-text-muted)]">
        Last updated by AXIOM · PRICEIQ
      </p>
    </div>
  )
}
