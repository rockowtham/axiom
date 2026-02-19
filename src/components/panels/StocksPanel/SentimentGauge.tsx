import type { PriceIQResult } from '@/hooks/usePriceIQ'

function getSentimentColor(score: number): string {
  if (score <= -0.6) return '#F85149'
  if (score <= -0.2) return '#D29922'
  if (score <= 0.2) return '#8B949E'
  if (score <= 0.6) return '#3FB950'
  return '#2EA043'
}

function getSentimentLabel(score: number): string {
  if (score <= -0.6) return 'VERY BEARISH'
  if (score <= -0.2) return 'BEARISH'
  if (score <= 0.2) return 'NEUTRAL'
  if (score <= 0.6) return 'POSITIVE'
  return 'VERY BULLISH'
}

export function SentimentGauge({ data }: { data: PriceIQResult }) {
  const score = data.sentiment ?? 0.24
  const deg = 90 + (score + 1) * 90
  const color = getSentimentColor(score)
  const label = getSentimentLabel(score)

  return (
    <div className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4">
      <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-[var(--axiom-text-muted)]">
        AXIOM · SENTIMENT GAUGE
      </p>
      <div className="relative mx-auto flex flex-col items-center" style={{ width: 180 }}>
        <svg viewBox="0 0 200 120" className="w-full">
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="rgba(255,255,255,0.08)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={`${((score + 1) / 2) * 251.2} 251.2`}
          />
          <line
            x1="100"
            y1="100"
            x2={100 + 70 * Math.cos((deg * Math.PI) / 180)}
            y2={100 - 70 * Math.sin((deg * Math.PI) / 180)}
            stroke="white"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute bottom-0 flex flex-col items-center">
          <span className="text-2xl font-bold text-[var(--axiom-text)]">{score.toFixed(2)}</span>
          <span className="text-xs font-medium" style={{ color }}>
            {label}
          </span>
        </div>
      </div>
      <div className="mt-4 space-y-2 text-xs">
        <div className="flex items-center justify-between">
          <span className="text-[var(--axiom-text-muted)]">News Sentiment</span>
          <span className="text-[var(--axiom-text)]">-0.31</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--axiom-text-muted)]">Technical Mood</span>
          <span className="text-[var(--axiom-positive)]">+0.42</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-[var(--axiom-text-muted)]">Fundamental Score</span>
          <span className="text-[var(--axiom-text)]">+0.18</span>
        </div>
      </div>
    </div>
  )
}
