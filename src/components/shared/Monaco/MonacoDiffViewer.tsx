import React from 'react'
import { DiffEditor } from '@monaco-editor/react'
import { useTheme } from '@/hooks/useTheme'
import { registerAxiomThemes, AXIOM_THEME_MAP } from './MonacoThemes'
import { DIFF_EDITOR_OPTIONS } from './MonacoConfig'

export interface MonacoDiffViewerProps {
  original: string
  modified: string
  language: string
  height?: string
}

export function MonacoDiffViewer({
  original,
  modified,
  language,
  height = '100%',
}: MonacoDiffViewerProps) {
  const [theme] = useTheme()
  const monacoTheme = AXIOM_THEME_MAP[theme] ?? 'axiom-dark'

  return (
    <DiffEditor
      height={height}
      original={original}
      modified={modified}
      language={language}
      theme={monacoTheme}
      options={DIFF_EDITOR_OPTIONS}
      beforeMount={registerAxiomThemes}
    />
  )
}
