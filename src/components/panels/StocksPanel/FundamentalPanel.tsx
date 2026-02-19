import type { PriceIQResult } from '@/hooks/usePriceIQ'

export function FundamentalPanel({ data }: { data: PriceIQResult }) {
  const f = data.fundamentals || {}
  const rows = [
    ['P/E Ratio', f.pe],
    ['EPS', f.eps],
    ['Revenue', f.revenue],
    ['Market Cap', f.marketCap],
    ['52W High', f.high52w],
    ['52W Low', f.low52w],
    ['Avg Volume', f.avgVolume],
    ['Beta', f.beta],
    ['Dividend', f.dividend],
  ].filter(([, v]) => v != null)

  return (
    <div className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4">
      <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-[var(--axiom-text-muted)]">
        AXIOM · FUNDAMENTALS
      </p>
      <div className="grid grid-cols-2 gap-2 text-sm">
        {rows.slice(0, 4).map(([label, value]) => (
          <div key={label} className="rounded bg-[var(--axiom-bg)] p-2">
            <div className="text-[10px] text-[var(--axiom-text-muted)]">{label}</div>
            <div className="font-medium text-[var(--axiom-text)]">{String(value)}</div>
          </div>
        ))}
      </div>
      <div className="mt-2 space-y-1 text-xs">
        {rows.slice(4).map(([label, value]) => (
          <div key={label} className="flex justify-between">
            <span className="text-[var(--axiom-text-muted)]">{label}</span>
            <span className="text-[var(--axiom-text)]">{String(value)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
