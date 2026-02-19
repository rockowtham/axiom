import { useState, useEffect } from 'react'

export function useOllama(): [boolean, string[]] {
  const [ok, setOk] = useState(false)
  const [models, setModels] = useState<string[]>([])

  useEffect(() => {
    let cancelled = false
    async function check() {
      if (typeof window === 'undefined' || !window.axiom?.ollamaStatus) {
        setOk(false)
        return
      }
      try {
        const [status, list] = await Promise.all([
          window.axiom.ollamaStatus(),
          window.axiom.ollamaList(),
        ])
        if (!cancelled) {
          setOk(status)
          setModels(Array.isArray(list) ? list : [])
        }
      } catch {
        if (!cancelled) setOk(false)
      }
    }
    check()
    const t = setInterval(check, 10000)
    return () => {
      cancelled = true
      clearInterval(t)
    }
  }, [])

  return [ok, models]
}
