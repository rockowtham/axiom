import { usePriceIQ } from '@/hooks/usePriceIQ'
import { TickerSearch } from './TickerSearch'
import { PriceHeader } from './PriceHeader'
import { SignalBadge } from './SignalBadge'
import { FundamentalPanel } from './FundamentalPanel'
import { AgentStatusBar } from './AgentStatusBar'
import { CandlestickChart } from './CandlestickChart'
import { TechnicalPanel } from './TechnicalPanel'
import { SentimentGauge } from './SentimentGauge'
import { NewsHeadlines } from './NewsHeadlines'
import { NarrativeEngine } from './NarrativeEngine'

export function StocksPanel() {
  const {
    ticker,
    setTicker,
    timeframe,
    setTimeframe,
    running,
    result,
    error,
    runAnalysis,
  } = usePriceIQ()

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-4 py-3">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-sm font-semibold text-[var(--axiom-text)]">AXIOM · PRICEIQ</h1>
            <p className="text-xs text-[var(--axiom-text-muted)]">Multi-Agent Price Intelligence</p>
          </div>
          <span className="rounded-full border border-[var(--axiom-border)] px-2 py-0.5 text-[10px] text-[var(--axiom-text-muted)]">
            POWERED BY AXIOM · CORE
          </span>
        </div>
      </div>

      <TickerSearch
        ticker={ticker}
        setTicker={setTicker}
        timeframe={timeframe}
        setTimeframe={setTimeframe}
        running={running}
        onRun={runAnalysis}
        disabled={!ticker.trim()}
      />

      {error && (
        <div className="mx-4 mt-2 rounded border border-[var(--axiom-negative)] bg-[var(--axiom-negative)]/10 px-3 py-2 text-sm text-[var(--axiom-negative)]">
          {error}
        </div>
      )}

      <div className="flex flex-1 min-h-0 overflow-auto p-4">
        <div className="grid flex-1 grid-cols-12 gap-4" style={{ minWidth: 0 }}>
          {/* Left column ~28% */}
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-4 xl:col-span-3">
            {result ? (
              <>
                <PriceHeader data={result} />
                <SignalBadge data={result} />
                <FundamentalPanel data={result} />
                <AgentStatusBar data={result} />
              </>
            ) : (
              <div className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-6 text-center text-sm text-[var(--axiom-text-muted)]">
                Enter a ticker and run AXIOM analysis to see metrics.
              </div>
            )}
          </div>

          {/* Center column ~44% */}
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-5 xl:col-span-6">
            {result && (
              <>
                <CandlestickChart data={result} />
                <TechnicalPanel data={result} />
              </>
            )}
          </div>

          {/* Right column ~28% */}
          <div className="col-span-12 flex flex-col gap-4 lg:col-span-3 xl:col-span-3">
            {result && (
              <>
                <SentimentGauge data={result} />
                <NewsHeadlines data={result} />
                <NarrativeEngine data={result} />
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
