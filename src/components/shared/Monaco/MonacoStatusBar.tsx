import React from 'react'

export interface MonacoStatusBarProps {
  line: number
  column: number
  selectedLen: number
  language: string
  encoding: string
  eol: string
  isDirty: boolean
  filePath: string
  errorCount?: number
  warningCount?: number
  onLanguageClick?: () => void
}

export function MonacoStatusBar({
  line,
  column,
  selectedLen,
  language,
  encoding,
  eol,
  isDirty,
  filePath,
  errorCount = 0,
  warningCount = 0,
  onLanguageClick,
}: MonacoStatusBarProps) {
  const pathDisplay = filePath.length > 40 ? `...${filePath.slice(-37)}` : filePath
  return (
    <div
      className="flex h-[22px] items-center justify-between border-t border-[var(--axiom-border)] bg-[var(--axiom-bg)] px-2 font-mono text-[11px] text-[var(--axiom-text-secondary)]"
      style={{ height: 22 }}
    >
      <div className="flex items-center gap-3">
        <span>
          Ln {line}, Col {column}
        </span>
        {selectedLen > 0 && <span>{selectedLen} selected</span>}
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onLanguageClick}
          className="hover:text-[var(--axiom-text)]"
        >
          {language}
        </button>
        <span>{encoding}</span>
        <span>{eol}</span>
      </div>
      <div className="flex items-center gap-2">
        {isDirty ? (
          <span className="text-[var(--axiom-warning)]">● Unsaved</span>
        ) : (
          <span className="text-[var(--axiom-positive)]">✓ Saved</span>
        )}
        <span title={filePath} className="max-w-[200px] truncate">
          {pathDisplay}
        </span>
        {(errorCount > 0 || warningCount > 0) && (
          <span>
            {errorCount > 0 && (
              <span className="text-[var(--axiom-negative)]">✗ {errorCount}</span>
            )}
            {warningCount > 0 && (
              <span className="ml-1 text-[var(--axiom-warning)]">⚠ {warningCount}</span>
            )}
          </span>
        )}
      </div>
    </div>
  )
}
