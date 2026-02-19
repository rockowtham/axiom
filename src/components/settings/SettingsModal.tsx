import React, { useEffect, useRef } from 'react'
import { Modal } from '@/components/ui/Modal'
import { useSettings } from '@/contexts/SettingsContext'
import { RedisSettingsSection } from './RedisSettingsSection'
import { MonacoSettingsSection } from './MonacoSettingsSection'

export function SettingsModal() {
  const { settingsOpen, setSettingsOpen, scrollToSection } = useSettings()
  const redisRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (settingsOpen && scrollToSection === 'redis' && redisRef.current) {
      setTimeout(() => redisRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    }
  }, [settingsOpen, scrollToSection])

  if (!settingsOpen) return null

  return (
    <Modal title="AXIOM — Settings" onClose={() => setSettingsOpen(false)}>
      <div className="max-h-[70vh] overflow-auto">
        <div ref={redisRef}>
          <RedisSettingsSection />
        </div>
        <MonacoSettingsSection />
      </div>
    </Modal>
  )
}
