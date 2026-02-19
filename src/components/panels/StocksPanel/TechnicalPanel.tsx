import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Bar,
  ReferenceLine,
  Area,
} from 'recharts'
import type { PriceIQResult } from '@/hooks/usePriceIQ'

export function TechnicalPanel({ data }: { data: PriceIQResult }) {
  const rsi = data.rsi ?? 54.3
  const rsiData = [
    { name: '1', rsi: 45 },
    { name: '2', rsi: 48 },
    { name: '3', rsi: 52 },
    { name: '4', rsi: rsi },
    { name: '5', rsi: rsi + 2 },
  ]
  const macdData = (data.macd || []).length
    ? data.macd!.slice(-20).map((m, i) => ({
        name: String(i),
        macd: m.macd,
        signal: m.signal,
        hist: m.histogram,
      }))
    : [
        { name: '1', macd: -0.5, signal: -0.3, hist: -0.2 },
        { name: '2', macd: -0.2, signal: -0.2, hist: 0 },
        { name: '3', macd: 0.1, signal: -0.1, hist: 0.2 },
        { name: '4', macd: 0.4, signal: 0.1, hist: 0.3 },
        { name: '5', macd: 0.5, signal: 0.3, hist: 0.2 },
      ]

  const rsiLabel =
    rsi < 30 ? `RSI: ${rsi.toFixed(1)} — OVERSOLD` : rsi > 70 ? `RSI: ${rsi.toFixed(1)} — OVERBOUGHT` : `RSI: ${rsi.toFixed(1)}`
  const rsiPillColor = rsi < 30 ? 'var(--axiom-positive)' : rsi > 70 ? 'var(--axiom-negative)' : 'var(--axiom-accent)'

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4">
        <div className="mb-2 flex items-center justify-end">
          <span
            className="rounded px-2 py-0.5 text-xs font-medium text-white"
            style={{ backgroundColor: rsiPillColor }}
          >
            {rsiLabel}
          </span>
        </div>
        <div className="h-[120px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={rsiData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <defs>
                <linearGradient id="rsiOver" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(248,81,73,0.08)" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
                <linearGradient id="rsiUnder" x1="0" y1="1" x2="0" y2="0">
                  <stop offset="0%" stopColor="rgba(63,185,80,0.08)" />
                  <stop offset="100%" stopColor="transparent" />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" hide />
              <YAxis domain={[0, 100]} tickLine={false} axisLine={false} width={28} />
              <ReferenceLine y={30} stroke="var(--axiom-positive)" strokeDasharray="2 2" />
              <ReferenceLine y={70} stroke="var(--axiom-negative)" strokeDasharray="2 2" />
              <Line
                type="monotone"
                dataKey="rsi"
                stroke="#2F81F7"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="rounded-lg border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4">
        <p className="mb-2 font-mono text-[10px] text-[var(--axiom-text-muted)]">MACD</p>
        <div className="h-[100px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={macdData} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
              <XAxis dataKey="name" hide />
              <YAxis tickLine={false} axisLine={false} width={36} />
              <ReferenceLine y={0} stroke="white" strokeDasharray="2 2" strokeOpacity={0.5} />
              <Line type="monotone" dataKey="macd" stroke="#2F81F7" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="signal" stroke="#D29922" strokeWidth={2} dot={false} />
              <Bar dataKey="hist" fill="#3FB950" radius={1} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
