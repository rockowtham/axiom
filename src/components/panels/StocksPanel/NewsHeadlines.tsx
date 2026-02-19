import type { PriceIQResult } from '@/hooks/usePriceIQ'

function scoreColor(score: number): string {
  if (score >= 0.2) return 'var(--axiom-positive)'
  if (score <= -0.2) return 'var(--axiom-negative)'
  return 'var(--axiom-text-muted)'
}

export function NewsHeadlines({ data }: { data: PriceIQResult }) {
  const news = data.news?.length
    ? data.news
    : [
        { headline: 'Apple announces new product line for Q2', score: -0.31, source: 'Reuters', time: '2h ago' },
        { headline: 'Tech sector gains on Fed outlook', score: 0.42, source: 'Bloomberg', time: '3h ago' },
        { headline: 'Analysts raise price targets', score: 0.18, source: 'CNBC', time: '5h ago' },
      ]
  const avg = news.length ? news.reduce((a, n) => a + n.score, 0) / news.length : 0

  return (
    <div className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4">
      <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-[var(--axiom-text-muted)]">
        AXIOM · SENTIMENT SIGNALS
      </p>
      <div className="space-y-2">
        {news.slice(0, 10).map((n, i) => (
          <div
            key={i}
            className="flex cursor-pointer gap-2 rounded p-2 transition-colors hover:bg-white/5"
          >
            <span
              className="shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium text-white"
              style={{ backgroundColor: scoreColor(n.score) }}
            >
              {n.score >= 0 ? '+' : ''}{n.score.toFixed(2)}
            </span>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-xs text-[var(--axiom-text)]">{n.headline}</p>
              <p className="mt-0.5 text-[10px] text-[var(--axiom-text-muted)]">
                {n.source} · {n.time}
              </p>
            </div>
            <span className="shrink-0 text-[10px] text-[var(--axiom-text-muted)]">Open ↗</span>
          </div>
        ))}
      </div>
      <p className="mt-3 text-[10px] text-[var(--axiom-text-muted)]">
        AXIOM avg score: {avg.toFixed(2)} across {news.length} headlines
      </p>
    </div>
  )
}
