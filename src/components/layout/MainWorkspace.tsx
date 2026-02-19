import React from 'react'

export function MainWorkspace({ children }: { children: React.ReactNode }) {
  return (
    <main className="relative flex flex-1 flex-col min-h-0 overflow-hidden bg-[var(--axiom-bg)]">
      <div className="workspace-bokeh workspace-bokeh--tr" />
      <div className="workspace-bokeh workspace-bokeh--bl" />
      <div className="workspace-bokeh workspace-bokeh--center" />
      <div className="relative flex-1 overflow-auto">{children}</div>
    </main>
  )
}
