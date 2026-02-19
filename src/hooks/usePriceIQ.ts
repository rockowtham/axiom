import { useState, useCallback, useEffect } from 'react'

export type Timeframe = '1D' | '1W' | '1M' | '3M' | '6M' | '1Y' | '5Y'

export interface PriceIQResult {
  ticker: string
  companyName: string
  price: number
  change: number
  changePercent: number
  marketOpen: boolean
  signal: 'BUY' | 'SELL' | 'HOLD'
  entryPrice?: number
  stopLoss?: number
  target?: number
  rrRatio?: number
  confidence?: number
  fundamentals?: Record<string, number | string>
  rsi?: number
  macd?: { macd: number; signal: number; histogram: number }[]
  sentiment?: number
  news?: { headline: string; score: number; source: string; time: string }[]
  narrative?: {
    justification: string
    bullish: string[]
    bearish: string[]
    synthesis: string
    verdict: 'JUSTIFIED' | 'OVERVALUED' | 'UNDERVALUED'
  }
  agentStatus?: Record<string, { status: string; duration?: number }>
  ohlcv?: { time: string; open: number; high: number; low: number; close: number; volume: number }[]
}

export function usePriceIQ() {
  const [ticker, setTicker] = useState('')
  const [timeframe, setTimeframe] = useState<Timeframe>('1M')
  const [running, setRunning] = useState(false)
  const [result, setResult] = useState<PriceIQResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const runAnalysis = useCallback(async () => {
    if (!ticker.trim() || typeof window === 'undefined' || !window.axiom?.priceiqRun) return
    setError(null)
    setRunning(true)
    try {
      const res = await window.axiom.priceiqRun(ticker.trim().toUpperCase(), timeframe)
      if (res?.ok) {
        let pollId: ReturnType<typeof setInterval>
        pollId = setInterval(async () => {
          const status = await window.axiom!.priceiqStatus()
          if (!status?.running) {
            clearInterval(pollId)
            setRunning(false)
            const data = await window.axiom!.priceiqGetResult(ticker.trim().toUpperCase())
            setResult((data as PriceIQResult) || null)
          }
        }, 1500)
        setTimeout(() => {
          clearInterval(pollId)
          setRunning(false)
        }, 120000)
      } else {
        setRunning(false)
        setError((res as { error?: string })?.error || 'Analysis failed')
      }
    } catch (e) {
      setRunning(false)
      setError(e instanceof Error ? e.message : 'Failed to run analysis')
      // Demo mock when Python bridge unavailable
      const mock: PriceIQResult = {
        ticker: ticker.trim().toUpperCase(),
        companyName: 'Mock Company Inc.',
        price: 182.63,
        change: 4.21,
        changePercent: 1.8,
        marketOpen: true,
        signal: 'BUY',
        entryPrice: 178,
        stopLoss: 172,
        target: 192,
        rrRatio: 2.1,
        confidence: 78,
        fundamentals: { pe: 28.5, eps: 6.42, revenue: '394B', marketCap: '2.8T' },
        rsi: 54.3,
        sentiment: 0.24,
        news: [],
        narrative: {
          justification: 'Current price reflects strong fundamentals and technical support.',
          bullish: ['Earnings beat', 'Buyback program', 'Services growth'],
          bearish: ['Valuation premium', 'China exposure'],
          synthesis: 'Quality name with justified premium.',
          verdict: 'JUSTIFIED',
        },
        agentStatus: {
          fundamental: { status: 'COMPLETE', duration: 1.2 },
          technical: { status: 'COMPLETE', duration: 0.8 },
          sentiment: { status: 'COMPLETE', duration: 1.1 },
          narrative: { status: 'COMPLETE', duration: 2.0 },
        },
        ohlcv: [],
      }
      setResult(mock)
    }
  }, [ticker, timeframe])

  return {
    ticker,
    setTicker,
    timeframe,
    setTimeframe,
    running,
    result,
    error,
    runAnalysis,
  }
}
