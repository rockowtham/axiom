import React, { useState } from 'react'

export function RedisCliPanel({
  onExecute,
  disabled,
}: {
  onExecute: (cmd: string) => Promise<{ result: unknown; type: string }>
  disabled: boolean
}) {
  const [input, setInput] = useState('')
  const [output, setOutput] = useState<{ cmd: string; result: unknown; type: string }[]>([])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!input.trim() || disabled) return
    const cmd = input.trim()
    setInput('')
    const res = await onExecute(cmd)
    setOutput((prev) => [...prev.slice(-99), { cmd, result: res.result, type: res.type }])
  }

  return (
    <div className="flex h-full flex-col p-2">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <span className="text-[var(--axiom-text-muted)]">&gt;</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Redis command..."
          disabled={disabled}
          className="flex-1 rounded border border-[var(--axiom-border)] bg-[var(--axiom-bg)] px-2 py-1 font-mono text-sm text-[var(--axiom-text)]"
        />
      </form>
      <div className="mt-2 flex-1 overflow-auto font-mono text-xs">
        {output.map((o, i) => (
          <div key={i} className="border-b border-[var(--axiom-border)] py-1">
            <span className="text-[var(--axiom-text-muted)]">&gt; {o.cmd}</span>
            <pre
              className={`mt-0.5 ${
                o.type === 'error' ? 'text-[var(--axiom-negative)]' : 'text-[var(--axiom-text)]'
              }`}
            >
              {typeof o.result === 'object' ? JSON.stringify(o.result, null, 2) : String(o.result)}
            </pre>
          </div>
        ))}
      </div>
    </div>
  )
}
