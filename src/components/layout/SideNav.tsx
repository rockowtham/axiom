import { NavLink } from 'react-router-dom'
import {
  PlayCircle,
  Database,
  BookOpen,
  Cpu,
  BrainCircuit,
  FolderTree,
  LayoutGrid,
  Code2,
  CalendarClock,
  Zap,
  TerminalSquare,
  Server,
  Newspaper,
  TrendingUp,
  GraduationCap,
  Settings,
  HelpCircle,
} from 'lucide-react'
import { useSettings } from '@/contexts/SettingsContext'

const NAV_ITEMS: { path: string; label: string; icon: React.ElementType }[] = [
  { path: 'runs', label: 'RUNS', icon: PlayCircle },
  { path: 'rag', label: 'RAG', icon: Database },
  { path: 'notes', label: 'NOTES', icon: BookOpen },
  { path: 'mcp', label: 'MCP', icon: Cpu },
  { path: 'remme', label: 'REMME', icon: BrainCircuit },
  { path: 'explorer', label: 'EXPLORER', icon: FolderTree },
  { path: 'apps', label: 'APPS', icon: LayoutGrid },
  { path: 'ide', label: 'IDE', icon: Code2 },
  { path: 'scheduler', label: 'SCHEDULER', icon: CalendarClock },
  { path: 'skills', label: 'SKILLS', icon: Zap },
  { path: 'console', label: 'CONSOLE', icon: TerminalSquare },
  { path: 'redis', label: 'REDIS', icon: Server },
  { path: 'news', label: 'NEWS', icon: Newspaper },
  { path: 'stocks', label: 'STOCKS', icon: TrendingUp },
  { path: 'learn', label: 'LEARN', icon: GraduationCap },
]

export function SideNav() {
  const { openSettings } = useSettings()
  return (
    <aside
      className="flex w-16 shrink-0 flex-col items-center border-r border-[var(--axiom-border)] bg-[var(--axiom-bg)] py-3"
      style={{ width: 64 }}
    >
      <div className="mb-2 text-[20px] font-bold" style={{ color: '#2F81F7' }}>
        ✦
      </div>
      <div className="mb-2 h-px w-8 bg-[var(--axiom-border)]" />
      <nav className="flex flex-1 flex-col gap-0.5">
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={`/${path}`}
            className={({ isActive }) =>
              `no-drag flex flex-col items-center gap-0.5 rounded-md py-2 px-2 min-w-[48px] transition-colors ${
                isActive
                  ? 'border-l-2 border-[var(--axiom-accent)] bg-[var(--axiom-accent)]/10 text-[var(--axiom-accent)]'
                  : 'text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <Icon size={20} />
            <span className="text-[9px] font-medium">{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="mt-2 flex flex-col gap-1 border-t border-[var(--axiom-border)] pt-2">
        <button
          type="button"
          onClick={() => openSettings()}
          className="no-drag flex flex-col items-center gap-0.5 rounded py-1.5 text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white"
          title="Settings"
        >
          <Settings size={18} />
          <span className="text-[8px]">Settings</span>
        </button>
        <button
          type="button"
          className="no-drag flex flex-col items-center gap-0.5 rounded py-1.5 text-[var(--axiom-text-muted)] hover:bg-white/5 hover:text-white"
          title="Help"
        >
          <HelpCircle size={18} />
          <span className="text-[8px]">Help</span>
        </button>
      </div>
    </aside>
  )
}
