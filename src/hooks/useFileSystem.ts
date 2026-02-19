import { useCallback } from 'react'

export function useFileSystem() {
  const readFile = useCallback(async (path: string): Promise<string> => {
    if (typeof window === 'undefined' || !window.axiom?.readFile) return ''
    return window.axiom.readFile(path)
  }, [])

  const writeFile = useCallback(async (path: string, content: string): Promise<void> => {
    if (typeof window === 'undefined' || !window.axiom?.writeFile) return
    await window.axiom.writeFile(path, content)
  }, [])

  const readDir = useCallback(
    async (path: string): Promise<{ name: string; isDir: boolean }[]> => {
      if (typeof window === 'undefined' || !window.axiom?.readDir) return []
      return window.axiom.readDir(path)
    },
    []
  )

  return { readFile, writeFile, readDir }
}
