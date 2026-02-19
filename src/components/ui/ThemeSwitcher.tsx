import React from 'react'
import { Sun, Moon, Sparkles } from 'lucide-react'
import { useTheme, cycleTheme } from '@/hooks/useTheme'

export function ThemeSwitcher() {
  const [theme, setTheme] = useTheme()

  const handleClick = () => {
    setTheme(cycleTheme(theme))
  }

  const label = theme === 'dark' ? 'Light' : theme === 'light' ? 'Midnight' : 'Dark'

  return (
    <button
      type="button"
      onClick={handleClick}
      className="no-drag flex h-8 w-8 items-center justify-center rounded-md text-[var(--axiom-text-secondary)] hover:bg-white/10 hover:text-white transition-colors"
      title={`Switch to ${label}`}
    >
      {theme === 'dark' && <Sun size={20} />}
      {theme === 'light' && <Moon size={20} />}
      {theme === 'midnight' && <Sparkles size={20} />}
    </button>
  )
}
