export type PanelId =
  | 'runs'
  | 'rag'
  | 'notes'
  | 'mcp'
  | 'remme'
  | 'explorer'
  | 'apps'
  | 'ide'
  | 'scheduler'
  | 'skills'
  | 'console'
  | 'redis'
  | 'news'
  | 'stocks'
  | 'learn'

export const PANEL_LABELS: Record<PanelId, string> = {
  runs: 'RUNS',
  rag: 'RAG DOCUMENTS',
  notes: 'NOTES',
  mcp: 'MCP',
  remme: 'REMME',
  explorer: 'EXPLORER',
  apps: 'APPS',
  ide: 'IDE',
  scheduler: 'SCHEDULER',
  skills: 'SKILLS',
  console: 'CONSOLE',
  redis: 'REDIS',
  news: 'PULSE',
  stocks: 'PRICEIQ · STOCK ANALYSIS',
  learn: 'LEARN',
}

export const PANEL_TITLES: Record<PanelId, string> = {
  runs: 'AXIOM — RUNS',
  rag: 'AXIOM — RAG DOCUMENTS',
  notes: 'AXIOM — NOTES',
  mcp: 'AXIOM — MCP',
  remme: 'AXIOM — REMME',
  explorer: 'AXIOM — EXPLORER',
  apps: 'AXIOM — APPS',
  ide: 'AXIOM — IDE',
  scheduler: 'AXIOM — SCHEDULER',
  skills: 'AXIOM — SKILLS',
  console: 'AXIOM — CONSOLE',
  redis: 'AXIOM — REDIS',
  news: 'AXIOM — PULSE',
  stocks: 'AXIOM — PRICEIQ · STOCK ANALYSIS',
  learn: 'AXIOM — LEARN',
}

/** Map URL path segment to PanelId (used by TopBar to avoid circular dependency with App). */
export const PATH_TO_PANEL: Record<string, PanelId> = {
  runs: 'runs',
  rag: 'rag',
  notes: 'notes',
  mcp: 'mcp',
  remme: 'remme',
  explorer: 'explorer',
  apps: 'apps',
  ide: 'ide',
  scheduler: 'scheduler',
  skills: 'skills',
  console: 'console',
  redis: 'redis',
  news: 'news',
  stocks: 'stocks',
  learn: 'learn',
}

/** Monaco editor preferences (persisted via electron-store axiom.monaco.*) */
export interface MonacoPrefs {
  fontFamily: string
  fontSize: number
  lineHeight: number
  fontLigatures: boolean
  wordWrap: boolean
  minimap: 'off' | 'always' | 'ide-only'
  lineNumbers: 'on' | 'off' | 'relative'
  tabSize: number
  formatOnPaste: boolean
  formatOnSave: boolean
  bracketPairs: boolean
  stickyScroll: boolean
  cursorStyle: string
  cursorBlinking: string
  notesFontSize: number
  notesLineHeight: number
  notesLineNumbers: boolean
  focusMode: boolean
  typewriterMode: boolean
  intellisense: boolean
}

export const DEFAULT_MONACO_PREFS: MonacoPrefs = {
  fontFamily: "'JetBrains Mono', 'Fira Code', Consolas, monospace",
  fontSize: 14,
  lineHeight: 22,
  fontLigatures: true,
  wordWrap: true,
  minimap: 'ide-only',
  lineNumbers: 'on',
  tabSize: 2,
  formatOnPaste: true,
  formatOnSave: false,
  bracketPairs: true,
  stickyScroll: true,
  cursorStyle: 'line',
  cursorBlinking: 'smooth',
  notesFontSize: 15,
  notesLineHeight: 26,
  notesLineNumbers: false,
  focusMode: false,
  typewriterMode: false,
  intellisense: true,
}
