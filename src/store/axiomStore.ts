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
  news: 'news',
  stocks: 'stocks',
  learn: 'learn',
}
