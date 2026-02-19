import { useLocation } from 'react-router-dom'
import { FolderOpen, Cloud, RefreshCw, Bell, Minus, Square, X } from 'lucide-react'
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { PANEL_LABELS, PATH_TO_PANEL } from '@/store/axiomStore'
import type { PanelId } from '@/store/axiomStore'
import { useOllama } from '@/hooks/useOllama'
import { useState } from 'react'
import { Modal } from '@/components/ui/Modal'

export function TopBar() {
  const location = useLocation()
  const path = location.pathname.slice(1).split('/')[0] || 'rag'
  const panel: PanelId = PATH_TO_PANEL[path] ?? 'rag'
  const label = PANEL_LABELS[panel]
  const [ollamaOk] = useOllama()
  const [showOllamaModal, setShowOllamaModal] = useState(false)
  const sourceCount = panel === 'rag' ? 9 : 0

  if (typeof window !== 'undefined' && window.axiom?.setTitle) {
    window.axiom.setTitle(label)
  }

  return (
    <header
      className="drag flex h-12 shrink-0 items-center justify-between border-b border-[var(--axiom-border)] bg-[var(--axiom-bg)] px-4"
      style={{ height: 48 }}
    >
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-white">AX</span>
          <span className="text-lg font-bold" style={{ color: '#2F81F7' }}>
            IOM
          </span>
        </div>
        <div
          className="h-4 w-px bg-[#2A2F3A]"
          style={{ backgroundColor: 'var(--axiom-border)' }}
        />
        <span
          className="text-[11px] tracking-widest text-[var(--axiom-text-secondary)]"
          style={{ letterSpacing: '0.15em' }}
        >
          {label}
        </span>
        {sourceCount > 0 && (
          <span className="rounded-full bg-[var(--axiom-accent)]/20 px-2 py-0.5 text-xs font-medium text-[var(--axiom-accent)]">
            {sourceCount} SOURCES
          </span>
        )}
      </div>

      <div className="no-drag flex items-center gap-1">
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded text-[var(--axiom-text-secondary)] hover:bg-white/10 hover:text-white"
          title="Open"
        >
          <FolderOpen size={20} />
        </button>
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded text-[var(--axiom-text-secondary)] hover:bg-white/10 hover:text-white"
          title="Sync"
        >
          <Cloud size={20} />
        </button>
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded text-[var(--axiom-text-secondary)] hover:bg-white/10 hover:text-white"
          title="Refresh"
        >
          <RefreshCw size={20} />
        </button>
      </div>

      <div className="no-drag flex items-center gap-2">
        <StatusBadge
          status={ollamaOk ? 'online' : 'offline'}
          label="OLLAMA"
          onClick={() => setShowOllamaModal(true)}
        />
        <button
          type="button"
          className="flex h-8 w-8 items-center justify-center rounded text-[var(--axiom-text-secondary)] hover:bg-white/10 hover:text-white"
          title="Notifications"
        >
          <Bell size={20} />
        </button>
        <ThemeSwitcher />
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded hover:bg-white/10"
            onClick={() => window.axiom?.windowMinimize?.()}
          >
            <Minus size={16} />
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded hover:bg-white/10"
            onClick={() => window.axiom?.windowMaximize?.()}
          >
            <Square size={14} />
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded hover:bg-red-500/20 hover:text-red-400"
            onClick={() => window.axiom?.windowClose?.()}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {showOllamaModal && (
        <Modal title="AXIOM · CORE — Ollama" onClose={() => setShowOllamaModal(false)}>
          <p className="text-sm text-[var(--axiom-text-secondary)]">
            {ollamaOk
              ? 'Ollama is connected. Models available for AXIOM · CORE.'
              : 'Ollama is not running. Start Ollama to use local models.'}
          </p>
        </Modal>
      )}
    </header>
  )
}
