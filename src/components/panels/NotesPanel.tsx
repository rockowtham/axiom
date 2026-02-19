import React, { useState, useCallback } from 'react'
import { Bold, Italic, Code, Link, Eye, Columns, FileText, Search } from 'lucide-react'
import { MonacoMarkdown } from '@/components/shared/Monaco/MonacoMarkdown'
import { MonacoStatusBar } from '@/components/shared/Monaco/MonacoStatusBar'
import type * as Monaco from 'monaco-editor'

type ViewMode = 'editor' | 'preview' | 'split'

export function NotesPanel() {
  const [content, setContent] = useState('# AXIOM · Notes\n\nStart writing...\n')
  const [viewMode, setViewMode] = useState<ViewMode>('editor')
  const [line, setLine] = useState(1)
  const [column, setColumn] = useState(1)

  const editor = (window as unknown as { __axiomNotesEditor?: Monaco.editor.IStandaloneCodeEditor })
    .__axiomNotesEditor

  const runAction = useCallback((actionId: string) => {
    editor?.getAction(actionId)?.run()
  }, [])

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-3 py-2">
        <h1 className="text-sm font-medium tracking-wider text-[var(--axiom-text-secondary)]">
          AXIOM · NOTES
        </h1>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => runAction('axiom.notes.bold')}
            className="rounded p-1.5 text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white"
            title="Bold (Ctrl+B)"
          >
            <Bold size={16} />
          </button>
          <button
            type="button"
            onClick={() => runAction('axiom.notes.italic')}
            className="rounded p-1.5 text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white"
            title="Italic (Ctrl+I)"
          >
            <Italic size={16} />
          </button>
          <button
            type="button"
            onClick={() => runAction('axiom.notes.inlinecode')}
            className="rounded p-1.5 text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white"
            title="Inline code (Ctrl+`)"
          >
            <Code size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              const sel = editor?.getSelection()
              const selected = editor?.getModel()?.getValueInRange(sel!)
              editor?.executeEdits('', [
                {
                  range: sel!,
                  text: selected ? `[${selected}](url)` : '[text](url)',
                },
              ])
            }}
            className="rounded p-1.5 text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white"
            title="Link"
          >
            <Link size={16} />
          </button>
          <span className="mx-1 w-px bg-[var(--axiom-border)]" />
          <button
            type="button"
            onClick={() => setViewMode('editor')}
            className={`rounded p-1.5 ${viewMode === 'editor' ? 'bg-[var(--axiom-accent)]/20 text-[var(--axiom-accent)]' : 'text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white'}`}
            title="Editor"
          >
            <FileText size={16} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            className={`rounded p-1.5 ${viewMode === 'preview' ? 'bg-[var(--axiom-accent)]/20 text-[var(--axiom-accent)]' : 'text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white'}`}
            title="Preview"
          >
            <Eye size={16} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('split')}
            className={`rounded p-1.5 ${viewMode === 'split' ? 'bg-[var(--axiom-accent)]/20 text-[var(--axiom-accent)]' : 'text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white'}`}
            title="Split"
          >
            <Columns size={16} />
          </button>
          <span className="mx-1 w-px bg-[var(--axiom-border)]" />
          <button
            type="button"
            onClick={() => runAction('actions.find')}
            className="rounded p-1.5 text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white"
            title="Find"
          >
            <Search size={16} />
          </button>
        </div>
      </div>
      <div className="flex-1 min-h-0">
        <MonacoMarkdown
          value={content}
          onChange={setContent}
          viewMode={viewMode}
          noteTitle=""
        />
      </div>
      <MonacoStatusBar
        line={line}
        column={column}
        selectedLen={0}
        language="markdown"
        encoding="UTF-8"
        eol="LF"
        isDirty={false}
        filePath="Untitled note"
      />
    </div>
  )
}
