import { useState } from 'react'

export function RAGPanel() {
  const [selectedDoc, setSelectedDoc] = useState<string | null>(null)

  return (
    <div className="flex h-full flex-col p-4">
      <h1 className="mb-4 text-sm font-medium tracking-wider text-[var(--axiom-text-secondary)]">
        AXIOM · DISCOVERY WORKSPACE
      </h1>
      {!selectedDoc ? (
        <div className="flex flex-1 flex-col items-center justify-center">
          <div
            className="mb-4 flex h-[180px] w-[180px] items-center justify-center rounded-2xl border border-[var(--axiom-border)] bg-[var(--axiom-panel)]"
            style={{ borderRadius: 16 }}
          >
            <span className="text-4xl text-[var(--axiom-text-muted)]">📄</span>
          </div>
          <h2 className="text-lg font-semibold text-[var(--axiom-text)]">Document Viewer</h2>
          <p className="mt-1 text-sm text-[var(--axiom-text-secondary)]">
            Select a document from the AXIOM library to view
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-auto rounded border border-[var(--axiom-border)] bg-[var(--axiom-panel)] p-4">
          <div className="prose prose-invert max-w-none text-sm">
            <p>Document content would render here (e.g. Markdown).</p>
          </div>
        </div>
      )}
    </div>
  )
}
