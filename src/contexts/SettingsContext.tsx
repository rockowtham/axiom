import React, { createContext, useContext, useState, useCallback } from 'react'

type SettingsSection = 'redis' | null

interface SettingsContextValue {
  settingsOpen: boolean
  setSettingsOpen: (open: boolean) => void
  scrollToSection: SettingsSection
  openSettings: (section?: SettingsSection) => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [scrollToSection, setScrollToSectionState] = useState<SettingsSection>(null)

  const openSettings = useCallback((section?: SettingsSection) => {
    setScrollToSectionState(section || null)
    setSettingsOpen(true)
  }, [])

  const value: SettingsContextValue = {
    settingsOpen,
    setSettingsOpen,
    scrollToSection,
    openSettings,
  }

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) return { settingsOpen: false, setSettingsOpen: () => {}, scrollToSection: null as SettingsSection, openSettings: () => {} }
  return ctx
}
