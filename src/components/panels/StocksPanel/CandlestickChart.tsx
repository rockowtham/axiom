import { useEffect, useRef } from 'react'
import { createChart, type IChartApi, type ISeriesApi } from 'lightweight-charts'
import type { PriceIQResult } from '@/hooks/usePriceIQ'

export function CandlestickChart({ data }: { data: PriceIQResult }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const seriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)

  useEffect(() => {
    if (!containerRef.current || !data?.ohlcv?.length) return

    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: 'transparent' },
        textColor: '#8B949E',
        fontFamily: 'Geist Mono, monospace',
      },
      grid: {
        vertLines: { color: 'rgba(255,255,255,0.06)' },
        horzLines: { color: 'rgba(255,255,255,0.06)' },
      },
      width: containerRef.current.clientWidth,
      height: 280,
      rightPriceScale: { borderColor: 'rgba(255,255,255,0.08)' },
      timeScale: { borderColor: 'rgba(255,255,255,0.08)' },
    })

    const candleSeries = chart.addCandlestickSeries({
      upColor: '#3FB950',
      downColor: '#F85149',
      borderVisible: false,
      wickUpColor: '#3FB950',
      wickDownColor: '#F85149',
    })

    const bars = data.ohlcv.map((d) => ({
      time: (d.time as string).replace(/-/g, '').slice(0, 8) as unknown as string,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
    }))
    if (bars.length > 0) {
      candleSeries.setData(bars)
    } else {
      const base = data.price
      const mock = Array.from({ length: 30 }, (_, i) => {
        const o = base + (i - 15) * 2 + Math.random() * 4
        const c = o + (Math.random() - 0.5) * 6
        const h = Math.max(o, c) + Math.random() * 2
        const l = Math.min(o, c) - Math.random() * 2
        return {
          time: String(20240101 + i),
          open: Math.round(o * 100) / 100,
          high: Math.round(h * 100) / 100,
          low: Math.round(l * 100) / 100,
          close: Math.round(c * 100) / 100,
        }
      })
      candleSeries.setData(mock)
    }

    chartRef.current = chart
    seriesRef.current = candleSeries

    const onResize = () => {
      if (containerRef.current && chartRef.current) chartRef.current.applyOptions({ width: containerRef.current.clientWidth })
    }
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('resize', onResize)
      chart.remove()
      chartRef.current = null
      seriesRef.current = null
    }
  }, [data?.ticker, data?.ohlcv?.length])

  if (!data?.ohlcv?.length && !data?.price) return null

  return (
    <div className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="font-mono text-[10px] text-[var(--axiom-text-muted)]">
          {data.ticker} · AXIOM · PRICEIQ
        </span>
      </div>
      <div ref={containerRef} className="w-full" style={{ height: 280 }} />
    </div>
  )
}
