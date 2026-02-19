import { useState, useRef, useEffect } from 'react'
import { Play } from 'lucide-react'
import type { Timeframe } from '@/hooks/usePriceIQ'

const TIMEFRAMES: Timeframe[] = ['1D', '1W', '1M', '3M', '6M', '1Y', '5Y']
const TICKER_SUGGESTIONS = ['AAPL', 'TSLA', 'NVDA', 'MSFT', 'GOOGL', 'AMZN', 'META', 'AMD', 'JPM']

export function TickerSearch({
  ticker,
  setTicker,
  timeframe,
  setTimeframe,
  running,
  onRun,
  disabled,
}: {
  ticker: string
  setTicker: (v: string) => void
  timeframe: Timeframe
  setTimeframe: (v: Timeframe) => void
  running: boolean
  onRun: () => void
  disabled: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const filtered = TICKER_SUGGESTIONS.filter(
    (t) => t.toLowerCase().startsWith(ticker.toLowerCase()) && t !== ticker.toUpperCase()
  )

  return (
    <div
      className="flex h-[52px] items-center gap-4 border-b border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-4"
      style={{ height: 52 }}
    >
      <div ref={ref} className="relative" style={{ width: 380 }}>
        <input
          type="text"
          value={ticker}
          onChange={(e) => {
            setTicker(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          placeholder="Enter ticker (e.g. AAPL, TSLA, NVDA)"
          className="w-full rounded border border-[var(--axiom-border)] bg-[var(--axiom-bg)] py-2 px-3 text-sm text-[var(--axiom-text)] placeholder:text-[var(--axiom-text-muted)] focus:border-[var(--axiom-accent)] focus:outline-none"
        />
        {open && filtered.length > 0 && (
          <ul className="absolute top-full left-0 z-10 mt-1 w-full rounded border border-[var(--axiom-border)] bg-[var(--axiom-panel)] py-1 shadow-lg">
            {filtered.slice(0, 8).map((t) => (
              <li key={t}>
                <button
                  type="button"
                  className="w-full px-3 py-2 text-left text-sm text-[var(--axiom-text)] hover:bg-white/5"
                  onClick={() => {
                    setTicker(t)
                    setOpen(false)
                  }}
                >
                  {t}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="flex gap-1">
        {TIMEFRAMES.map((tf) => (
          <button
            key={tf}
            type="button"
            onClick={() => setTimeframe(tf)}
            className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
              timeframe === tf
                ? 'bg-[var(--axiom-accent)] text-white'
                : 'text-[var(--axiom-text-secondary)] hover:bg-white/5 hover:text-white'
            }`}
          >
            {tf}
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={onRun}
        disabled={disabled}
        className="ml-auto flex items-center gap-2 rounded bg-[var(--axiom-accent)] px-4 py-2 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {running ? (
          <>
            <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            AXIOM Analyzing...
          </>
        ) : (
          <>
            <Play size={16} />
            RUN AXIOM ANALYSIS
          </>
        )}
      </button>
    </div>
  )
}
