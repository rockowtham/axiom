import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useTheme } from '@/hooks/useTheme'
import { TopBar } from '@/components/layout/TopBar'
import { SideNav } from '@/components/layout/SideNav'
import { FilePanel } from '@/components/layout/FilePanel'
import { MainWorkspace } from '@/components/layout/MainWorkspace'
import { PANEL_LABELS, PATH_TO_PANEL, type PanelId } from '@/store/axiomStore'
import { RAGPanel } from '@/components/panels/RAGPanel'
import { RunsPanel } from '@/components/panels/RunsPanel'
import { NotesPanel } from '@/components/panels/NotesPanel'
import { MCPPanel } from '@/components/panels/MCPPanel'
import { RemmePanel } from '@/components/panels/RemmePanel'
import { ExplorerPanel } from '@/components/panels/ExplorerPanel'
import { IDEPanel } from '@/components/panels/IDEPanel'
import { AppsPanel } from '@/components/panels/AppsPanel'
import { SchedulerPanel } from '@/components/panels/SchedulerPanel'
import { SkillsPanel } from '@/components/panels/SkillsPanel'
import { ConsolePanel } from '@/components/panels/ConsolePanel'
import { NewsPanel } from '@/components/panels/NewsPanel'
import { LearnPanel } from '@/components/panels/LearnPanel'
import { StocksPanel } from '@/components/panels/StocksPanel/StocksPanel'
import { RedisPanel } from '@/components/panels/RedisPanel/RedisPanel'
import { SettingsProvider, useSettings } from '@/contexts/SettingsContext'
import { SettingsModal } from '@/components/settings/SettingsModal'

const PANEL_ROUTES: { path: string; panel: PanelId; Component: React.ComponentType }[] = [
  { path: 'runs', panel: 'runs', Component: RunsPanel },
  { path: 'rag', panel: 'rag', Component: RAGPanel },
  { path: 'notes', panel: 'notes', Component: NotesPanel },
  { path: 'mcp', panel: 'mcp', Component: MCPPanel },
  { path: 'remme', panel: 'remme', Component: RemmePanel },
  { path: 'explorer', panel: 'explorer', Component: ExplorerPanel },
  { path: 'apps', panel: 'apps', Component: AppsPanel },
  { path: 'ide', panel: 'ide', Component: IDEPanel },
  { path: 'scheduler', panel: 'scheduler', Component: SchedulerPanel },
  { path: 'skills', panel: 'skills', Component: SkillsPanel },
  { path: 'console', panel: 'console', Component: ConsolePanel },
  { path: 'redis', panel: 'redis', Component: RedisPanel },
  { path: 'news', panel: 'news', Component: NewsPanel },
  { path: 'stocks', panel: 'stocks', Component: StocksPanel },
  { path: 'learn', panel: 'learn', Component: LearnPanel },
]

function AppContent() {
  const location = useLocation()
  const path = location.pathname.slice(1).split('/')[0] || 'rag'
  const activePanel = PATH_TO_PANEL[path] ?? 'rag'
  const showWorkspace = activePanel === 'notes'

  return (
    <div className="flex h-full bg-[var(--axiom-bg)]">
      <SideNav />
      <div className="flex flex-1 flex-col min-w-0">
        <TopBar />
        <div className="flex flex-1 min-h-0">
          {showWorkspace && <FilePanel />}
          <MainWorkspace>
            <Routes>
              {PANEL_ROUTES.map(({ path, panel, Component }) => (
                <Route
                  key={path}
                  path={path}
                  element={
                    <PanelWrapper panel={panel} label={PANEL_LABELS[panel]}>
                      <Component />
                    </PanelWrapper>
                  }
                />
              ))}
              <Route path="/" element={<Navigate to="/rag" replace />} />
              <Route path="*" element={<Navigate to="/rag" replace />} />
            </Routes>
          </MainWorkspace>
        </div>
      </div>
    </div>
  )
}

function PanelWrapper({
  panel,
  label,
  children,
}: {
  panel: PanelId
  label: string
  children: React.ReactNode
}) {
  return <>{children}</>
}

export default function App() {
  return (
    <SettingsProvider>
      <div className="h-full">
        <AppContent />
        <SettingsModal />
      </div>
    </SettingsProvider>
  )
}

export { PANEL_ROUTES }
