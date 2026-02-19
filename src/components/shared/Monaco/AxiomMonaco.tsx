import React, { useRef, useEffect, useCallback } from 'react'
import Editor, { OnMount, BeforeMount } from '@monaco-editor/react'
import type * as Monaco from 'monaco-editor'
import { useTheme } from '@/hooks/useTheme'
import { registerAxiomThemes, AXIOM_THEME_MAP } from './MonacoThemes'
import { BASE_EDITOR_OPTIONS } from './MonacoConfig'

export interface AxiomMonacoProps {
  value: string
  language: string
  onChange?: (value: string) => void
  options?: Monaco.editor.IStandaloneEditorConstructionOptions
  onMount?: (editor: Monaco.editor.IStandaloneCodeEditor, monaco: typeof Monaco) => void
  height?: string
  readOnly?: boolean
  className?: string
}

function wrapSelection(
  editor: Monaco.editor.IStandaloneCodeEditor,
  wrapper: string
) {
  const selection = editor.getSelection()
  if (!selection) return
  const model = editor.getModel()
  const selected = model?.getValueInRange(selection) ?? ''
  const wrapped = selected ? `${wrapper}${selected}${wrapper}` : `${wrapper}${wrapper}`
  editor.executeEdits('', [{ range: selection, text: wrapped }])
  if (!selected) {
    editor.setPosition({
      lineNumber: selection.startLineNumber,
      column: selection.startColumn + wrapper.length,
    })
  }
}

const SLASH_COMMANDS = [
  { label: '/h1', description: 'Heading 1', insertText: '# $1\n' },
  { label: '/h2', description: 'Heading 2', insertText: '## $1\n' },
  { label: '/h3', description: 'Heading 3', insertText: '### $1\n' },
  { label: '/code', description: 'Code block', insertText: '```${1:language}\n$2\n```\n' },
  { label: '/table', description: 'Table', insertText: '| ${1:Col1} | ${2:Col2} |\n|------|------|\n| $3 | $4 |\n' },
  { label: '/todo', description: 'Task list', insertText: '- [ ] $1\n' },
  { label: '/link', description: 'Link', insertText: '[$1]($2)' },
  { label: '/wiki', description: 'Wiki link', insertText: '[[$1]]' },
  { label: '/divider', description: 'Horizontal rule', insertText: '\n---\n\n' },
]

export const AxiomMonaco: React.FC<AxiomMonacoProps> = ({
  value,
  language,
  onChange,
  options = {},
  onMount,
  height = '100%',
  readOnly = false,
  className = '',
}) => {
  const [theme] = useTheme()
  const editorRef = useRef<Monaco.editor.IStandaloneCodeEditor | null>(null)
  const monacoRef = useRef<typeof Monaco | null>(null)

  const handleBeforeMount: BeforeMount = useCallback((monaco) => {
    registerAxiomThemes(monaco)
    monaco.languages.registerCompletionItemProvider('markdown', {
      triggerCharacters: ['[', '#', '/'],
      provideCompletionItems: (model, position) => {
        const word = model.getWordUntilPosition(position)
        const range = {
          startLineNumber: position.lineNumber,
          endLineNumber: position.lineNumber,
          startColumn: word.startColumn,
          endColumn: word.endColumn,
        }
        const lineContent = model.getLineContent(position.lineNumber)
        if (lineContent.trim() === '/') {
          return {
            suggestions: SLASH_COMMANDS.map((cmd) => ({
              label: cmd.label,
              kind: monaco.languages.CompletionItemKind.Snippet,
              documentation: cmd.description,
              insertText: cmd.insertText,
              insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
              range,
            })),
          }
        }
        return { suggestions: [] }
      },
    })
    monaco.editor.addEditorAction({
      id: 'axiom.notes.bold',
      label: 'AXIOM Notes: Toggle Bold',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyB],
      run: (ed) => wrapSelection(ed, '**'),
    })
    monaco.editor.addEditorAction({
      id: 'axiom.notes.italic',
      label: 'AXIOM Notes: Toggle Italic',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyI],
      run: (ed) => wrapSelection(ed, '_'),
    })
    monaco.editor.addEditorAction({
      id: 'axiom.notes.inlinecode',
      label: 'AXIOM Notes: Toggle Inline Code',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyCode.Backquote],
      run: (ed) => wrapSelection(ed, '`'),
    })
    monaco.editor.addEditorAction({
      id: 'axiom.notes.wikilink',
      label: 'AXIOM Notes: Insert Wiki Link',
      keybindings: [monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyK],
      run: (ed) => {
        const selection = ed.getSelection()
        if (!selection) return
        const selected = ed.getModel()?.getValueInRange(selection)
        ed.executeEdits('', [
          {
            range: selection,
            text: selected ? `[[${selected}]]` : '[[]]',
          },
        ])
        if (!selected) {
          ed.setPosition({
            lineNumber: selection.startLineNumber,
            column: selection.startColumn + 2,
          })
        }
      },
    })
    monacoRef.current = monaco
  }, [])

  const handleMount: OnMount = useCallback(
    (editor, monaco) => {
      editorRef.current = editor
      editor.focus()
      const model = editor.getModel()
      if (model) {
        const lastLine = model.getLineCount()
        const lastCol = model.getLineMaxColumn(lastLine)
        editor.setPosition({ lineNumber: lastLine, column: lastCol })
      }
      onMount?.(editor, monaco)
    },
    [onMount]
  )

  useEffect(() => {
    if (monacoRef.current) {
      const monacoTheme = AXIOM_THEME_MAP[theme] ?? 'axiom-dark'
      monacoRef.current.editor.setTheme(monacoTheme)
    }
  }, [theme])

  return (
    <Editor
      height={height}
      language={language}
      value={value}
      theme={AXIOM_THEME_MAP[theme] ?? 'axiom-dark'}
      options={{ ...BASE_EDITOR_OPTIONS, ...options, readOnly }}
      onChange={(val) => onChange?.(val ?? '')}
      beforeMount={handleBeforeMount}
      onMount={handleMount}
      className={className}
      loading={
        <div className="axiom-monaco-loading">
          <span className="axiom-monaco-loading-text">Loading AXIOM Editor...</span>
        </div>
      }
    />
  )
}
