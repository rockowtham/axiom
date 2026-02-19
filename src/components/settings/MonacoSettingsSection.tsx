import React from 'react'

export function MonacoSettingsSection() {
  return (
    <div id="axiom-settings-monaco" className="border-t border-[var(--axiom-border)] pt-4 mt-4">
      <h3 className="text-sm font-semibold text-[var(--axiom-text)]">
        AXIOM · MONACO EDITOR
      </h3>
      <p className="text-xs text-[var(--axiom-text-secondary)] mt-1">
        Font, behavior, and panel-specific options.
      </p>
      <div className="mt-3 space-y-3">
        <div>
          <label className="block text-xs text-[var(--axiom-text-muted)]">Font size</label>
          <input
            type="number"
            min={10}
            max={24}
            defaultValue={14}
            className="mt-1 w-20 rounded border border-[var(--axiom-border)] bg-[var(--axiom-bg)] px-2 py-1 text-sm text-[var(--axiom-text)]"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--axiom-text-muted)]">Line height</label>
          <input
            type="number"
            min={16}
            max={32}
            defaultValue={22}
            className="mt-1 w-20 rounded border border-[var(--axiom-border)] bg-[var(--axiom-bg)] px-2 py-1 text-sm text-[var(--axiom-text)]"
          />
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="monaco-wordwrap" defaultChecked className="rounded" />
          <label htmlFor="monaco-wordwrap" className="text-xs text-[var(--axiom-text)]">
            Word wrap
          </label>
        </div>
        <div className="flex items-center gap-2">
          <input type="checkbox" id="monaco-minimap" className="rounded" />
          <label htmlFor="monaco-minimap" className="text-xs text-[var(--axiom-text)]">
            Minimap (IDE only)
          </label>
        </div>
      </div>
    </div>
  )
}
