import React, { useState, useCallback, useRef } from 'react'
import type * as Monaco from 'monaco-editor'
import { AxiomMonaco } from './AxiomMonaco'
import { IDE_EDITOR_OPTIONS } from './MonacoConfig'
import { MonacoTabBar } from './MonacoTabBar'
import { MonacoBreadcrumb } from './MonacoBreadcrumb'
import { MonacoStatusBar } from './MonacoStatusBar'

export interface IDETab {
  id: string
  filePath: string
  fileName: string
  language: string
  content: string
  isDirty: boolean
  isReadOnly?: boolean
  cursorPos?: { line: number; column: number }
}

export interface MonacoIDEProps {
  tabs: IDETab[]
  activeTabId: string
  onTabChange: (tabId: string) => void
  onTabClose: (tabId: string) => void
  onContentChange: (tabId: string, content: string) => void
  onSave: (tabId: string) => void
  onNewFile: () => void
  diffMode?: boolean
  diffOriginal?: string
}

export const MonacoIDE: React.FC<MonacoIDEProps> = ({
  tabs,
  activeTabId,
  onTabChange,
  onTabClose,
  onContentChange,
  onSave,
  onNewFile,
  diffMode = false,
  diffOriginal = '',
}) => {
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null)
  const [cursorPos, setCursorPos] = useState({ line: 1, column: 1 })
  const [selectedLen, setSelectedLen] = useState(0)
  const [language, setLanguage] = useState('plaintext')
  const [encoding] = useState('UTF-8')
  const [eol] = useState('LF')

  const activeTab = tabs.find((t) => t.id === activeTabId)

  const handleMount = useCallback(
    (editor: Monaco.editor.IStandaloneCodeEditor, monaco: typeof Monaco) => {
      editorRef.current = editor
      editor.onDidChangeCursorPosition((e) => {
        setCursorPos({ line: e.position.lineNumber, column: e.position.column })
      })
      editor.onDidChangeCursorSelection((e) => {
        const model = editor.getModel()
        if (model) {
          const sel = model.getValueInRange(e.selection)
          setSelectedLen(sel.length)
        }
      })
      const model = editor.getModel()
      if (model) {
        setLanguage(model.getLanguageId())
        monaco.editor.onDidChangeModelLanguage((e) => {
          if (e.model === model) setLanguage(e.newLanguage)
        })
      }
      editor.addCommand(
        monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS,
        () => onSave(activeTabId)
      )
      ;(window as unknown as { __axiomIDEEditor?: Monaco.editor.IStandaloneCodeEditor }).__axiomIDEEditor =
        editor
    },
    [activeTabId, onSave]
  )

  return (
    <div className="axiom-ide-container">
      <MonacoTabBar
        tabs={tabs}
        activeTabId={activeTabId}
        onTabChange={onTabChange}
        onTabClose={onTabClose}
        onNewFile={onNewFile}
      />
      {activeTab && <MonacoBreadcrumb filePath={activeTab.filePath} />}
      <div className="axiom-ide-editor-area">
        {diffMode ? (
          <div className="p-4 text-sm text-[var(--axiom-text-muted)]">
            Diff view (original vs modified) — use AxiomMonaco for full diff.
          </div>
        ) : activeTab ? (
          <AxiomMonaco
            key={activeTab.id}
            value={activeTab.content}
            language={activeTab.language}
            onChange={(val) => onContentChange(activeTab.id, val)}
            options={{
              ...IDE_EDITOR_OPTIONS,
              readOnly: activeTab.isReadOnly,
            }}
            onMount={handleMount}
          />
        ) : (
          <div className="axiom-ide-empty">
            <p>Open a file to start editing</p>
            <button
              type="button"
              onClick={onNewFile}
              className="rounded border border-[var(--axiom-border)] px-4 py-2 text-sm hover:bg-white/5"
            >
              + New File
            </button>
          </div>
        )}
      </div>
      <MonacoStatusBar
        line={cursorPos.line}
        column={cursorPos.column}
        selectedLen={selectedLen}
        language={language}
        encoding={encoding}
        eol={eol}
        isDirty={activeTab?.isDirty ?? false}
        filePath={activeTab?.filePath ?? ''}
        onLanguageClick={() => {
          editorRef.current?.getAction('editor.action.changeLanguageMode')?.run()
        }}
      />
    </div>
  )
}
