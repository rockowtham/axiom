import React, { useState, useCallback } from 'react'
import { MonacoIDE, type IDETab } from '@/components/shared/Monaco/MonacoIDE'

function detectLanguage(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase()
  const map: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    py: 'python',
    rs: 'rust',
    go: 'go',
    java: 'java',
    cs: 'csharp',
    cpp: 'cpp',
    c: 'c',
    h: 'cpp',
    css: 'css',
    scss: 'scss',
    html: 'html',
    xml: 'xml',
    json: 'json',
    yaml: 'yaml',
    yml: 'yaml',
    md: 'markdown',
    sql: 'sql',
    sh: 'shell',
    bash: 'shell',
  }
  return map[ext ?? ''] ?? 'plaintext'
}

export function IDEPanel() {
  const [tabs, setTabs] = useState<IDETab[]>([])
  const [activeTabId, setActiveTabId] = useState('')

  const openFile = useCallback(async (filePath: string) => {
    const existing = tabs.find((t) => t.filePath === filePath)
    if (existing) {
      setActiveTabId(existing.id)
      return
    }
    let content = ''
    if (typeof window !== 'undefined' && window.axiom?.readFile) {
      try {
        content = await window.axiom.readFile(filePath)
      } catch {
        //
      }
    }
    const newTab: IDETab = {
      id: crypto.randomUUID(),
      filePath,
      fileName: filePath.split(/[/\\]/).pop() ?? 'file',
      language: detectLanguage(filePath),
      content,
      isDirty: false,
    }
    setTabs((prev) => [...prev, newTab])
    setActiveTabId(newTab.id)
  }, [tabs])

  const saveFile = useCallback(
    async (tabId: string) => {
      const tab = tabs.find((t) => t.id === tabId)
      if (!tab) return
      if (typeof window !== 'undefined' && window.axiom?.writeFile && tab.filePath !== 'untitled') {
        try {
          await window.axiom.writeFile(tab.filePath, tab.content)
        } catch {
          //
        }
      }
      setTabs((prev) =>
        prev.map((t) => (t.id === tabId ? { ...t, isDirty: false } : t))
      )
    },
    [tabs]
  )

  const handleTabClose = useCallback(
    (id: string) => {
      setTabs((prev) => prev.filter((t) => t.id !== id))
      if (activeTabId === id) {
        const remaining = tabs.filter((t) => t.id !== id)
        setActiveTabId(remaining[remaining.length - 1]?.id ?? '')
      }
    },
    [activeTabId, tabs]
  )

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <div className="border-b border-[var(--axiom-border)] bg-[var(--axiom-panel)] px-4 py-2">
        <h1 className="text-sm font-medium tracking-wider text-[var(--axiom-text-secondary)]">
          AXIOM · IDE
        </h1>
      </div>
      <div className="flex-1 min-h-0">
        <MonacoIDE
          tabs={tabs}
          activeTabId={activeTabId}
          onTabChange={setActiveTabId}
          onTabClose={handleTabClose}
          onContentChange={(id, content) => {
            setTabs((prev) =>
              prev.map((t) => (t.id === id ? { ...t, content, isDirty: true } : t))
            )
          }}
          onSave={saveFile}
          onNewFile={() => {
            const newTab: IDETab = {
              id: crypto.randomUUID(),
              filePath: 'untitled',
              fileName: 'untitled',
              language: 'plaintext',
              content: '',
              isDirty: false,
            }
            setTabs((prev) => [...prev, newTab])
            setActiveTabId(newTab.id)
          }}
        />
      </div>
    </div>
  )
}
