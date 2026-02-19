import React, { useState, useCallback, useRef, useEffect } from 'react'
import type * as Monaco from 'monaco-editor'
import { AxiomMonaco } from './AxiomMonaco'
import { MARKDOWN_EDITOR_OPTIONS } from './MonacoConfig'
import { AxiomMarkdownPreview } from './AxiomMarkdownPreview'

export interface MonacoMarkdownProps {
  value: string
  onChange: (value: string) => void
  viewMode: 'editor' | 'preview' | 'split'
  onEditorMount?: (editor: Monaco.editor.IStandaloneCodeEditor) => void
  readOnly?: boolean
  noteTitle?: string
}

export const MonacoMarkdown: React.FC<MonacoMarkdownProps> = ({
  value,
  onChange,
  viewMode,
  onEditorMount,
  readOnly = false,
  noteTitle = '',
}) => {
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null)
  const previewRef = useRef<HTMLDivElement>(null)
  const [scrollSync, setScrollSync] = useState(true)

  useEffect(() => {
    if (viewMode !== 'split' || !scrollSync) return
    const editor = editorRef.current
    if (!editor) return
    const dispose = editor.onDidScrollChange((e) => {
      if (!previewRef.current) return
      const layout = editor.getLayoutInfo()
      const scrollRatio =
        (e.scrollTop || 0) /
        Math.max(1, editor.getScrollHeight() - (layout?.height ?? 0))
      const previewEl = previewRef.current
      previewEl.scrollTop =
        scrollRatio * Math.max(0, previewEl.scrollHeight - previewEl.clientHeight)
    })
    return () => dispose.dispose()
  }, [viewMode, scrollSync])

  const handleMount = useCallback(
    (editor: Monaco.editor.IStandaloneCodeEditor) => {
      editorRef.current = editor
      onEditorMount?.(editor)
      ;(window as unknown as { __axiomNotesEditor?: Monaco.editor.IStandaloneCodeEditor }).__axiomNotesEditor =
        editor
    },
    [onEditorMount]
  )

  return (
    <div className="axiom-md-container" data-view={viewMode}>
      {viewMode === 'split' && (
        <div className="axiom-md-sync-toggle">
          <button
            type="button"
            className={scrollSync ? 'active' : ''}
            onClick={() => setScrollSync(!scrollSync)}
            title="Toggle scroll sync"
          >
            {scrollSync ? '⇅ Synced' : '⇅ Free'}
          </button>
        </div>
      )}
      {(viewMode === 'editor' || viewMode === 'split') && (
        <div className="axiom-md-editor-pane">
          <AxiomMonaco
            value={value}
            language="markdown"
            onChange={onChange}
            options={{
              ...MARKDOWN_EDITOR_OPTIONS,
              fontSize: 15,
              lineHeight: 26,
              padding: { top: 32, bottom: 32 },
              lineNumbers: viewMode === 'split' ? 'on' : 'off',
            }}
            onMount={(ed) => handleMount(ed)}
            readOnly={readOnly}
          />
        </div>
      )}
      {(viewMode === 'preview' || viewMode === 'split') && (
        <div className="axiom-md-preview-pane" ref={previewRef}>
          <AxiomMarkdownPreview content={value} title={noteTitle} />
        </div>
      )}
    </div>
  )
}
