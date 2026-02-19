import { useCallback, useRef } from 'react'
import type * as Monaco from 'monaco-editor'

export function useMonacoEditor(editorRef: React.RefObject<Monaco.editor.IStandaloneCodeEditor | null>) {
  const executeAction = useCallback(
    (actionId: string) => {
      editorRef.current?.getAction(actionId)?.run()
    },
    [editorRef]
  )

  const formatDocument = useCallback(() => {
    executeAction('editor.action.formatDocument')
  }, [executeAction])

  const findAndReplace = useCallback(() => {
    executeAction('editor.action.startFindReplaceAction')
  }, [executeAction])

  const goToLine = useCallback(
    (n: number) => {
      editorRef.current?.revealLine(n)
      editorRef.current?.setPosition({ lineNumber: n, column: 1 })
    },
    [editorRef]
  )

  const foldAll = useCallback(() => {
    executeAction('editor.foldAll')
  }, [executeAction])

  const unfoldAll = useCallback(() => {
    executeAction('editor.unfoldAll')
  }, [executeAction])

  const toggleMinimap = useCallback(() => {
    const ed = editorRef.current
    if (!ed) return
    const opts = ed.getOptions()
    const current = opts.get(1)
    ed.updateOptions({
      minimap: { enabled: !(current as { enabled?: boolean })?.enabled },
    } as Monaco.editor.IStandaloneEditorConstructionOptions)
  }, [editorRef])

  const toggleWordWrap = useCallback(() => {
    const ed = editorRef.current
    if (!ed) return
    const opts = ed.getOptions()
    const current = opts.get(132)
    ed.updateOptions({ wordWrap: current === 'on' ? 'off' : 'on' })
  }, [editorRef])

  const getSelectedText = useCallback(() => {
    const ed = editorRef.current
    const sel = ed?.getSelection()
    if (!sel) return ''
    return ed?.getModel()?.getValueInRange(sel) ?? ''
  }, [editorRef])

  const insertTextAtCursor = useCallback(
    (text: string) => {
      const ed = editorRef.current
      const sel = ed?.getSelection()
      if (!sel) return
      ed?.executeEdits('', [{ range: sel, text }])
    },
    [editorRef]
  )

  const getWordCount = useCallback(() => {
    const model = editorRef.current?.getModel()
    if (!model) return 0
    const text = model.getValue()
    return text.split(/\s+/).filter(Boolean).length
  }, [editorRef])

  const getLineCount = useCallback(() => {
    return editorRef.current?.getModel()?.getLineCount() ?? 0
  }, [editorRef])

  return {
    executeAction,
    formatDocument,
    findAndReplace,
    goToLine,
    foldAll,
    unfoldAll,
    toggleMinimap,
    toggleWordWrap,
    getSelectedText,
    insertTextAtCursor,
    getWordCount,
    getLineCount,
  }
}
