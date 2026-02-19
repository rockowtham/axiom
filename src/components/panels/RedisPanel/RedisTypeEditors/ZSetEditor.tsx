import React from 'react'

interface ZSetEditorProps {
  value: { members: { member: string; score: number }[]; total: number } | null
  profileId: string | null
  key: string
  onRefresh: () => void
  onValueChange: () => void
}

export function ZSetEditor({ value }: ZSetEditorProps) {
  const members = value?.members ?? []
  const total = value?.total ?? 0
  return (
    <div className="flex flex-1 flex-col overflow-auto p-4">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--axiom-border)] text-left text-[var(--axiom-text-muted)]">
            <th className="w-24 pb-2 pr-4 font-medium">SCORE</th>
            <th className="pb-2 font-medium">MEMBER</th>
          </tr>
        </thead>
        <tbody>
          {members.map(({ member, score }, i) => (
            <tr key={i} className="border-b border-[var(--axiom-border)]">
              <td className="py-2 pr-4 text-[var(--axiom-text)]">{score}</td>
              <td className="py-2 font-mono text-[var(--axiom-text)] break-all">{member}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2 text-[10px] text-[var(--axiom-text-muted)]">
        Showing {members.length} of {total} members
      </p>
    </div>
  )
}
