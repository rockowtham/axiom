import { useState } from 'react'
import { Search, Plus } from 'lucide-react'
import { TreeItem } from '@/components/ui/TreeItem'

const MOCK_TREE = [
  { name: 'Documents', isDir: true, children: [{ name: 'readme.md', isDir: false }] },
  { name: 'Research', isDir: true, children: [] },
]

export function FilePanel() {
  const [search, setSearch] = useState('')
  const [openDirs, setOpenDirs] = useState<Record<string, boolean>>({ Documents: true })
  const [indexed, setIndexed] = useState(46)
  const [total, setTotal] = useState(46)

  const toggleDir = (name: string) => {
    setOpenDirs((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  return (
    <aside
      className="flex w-[340px] shrink-0 flex-col border-r border-[var(--axiom-border)] bg-[var(--axiom-panel)]"
      style={{ minWidth: 200, maxWidth: 400 }}
    >
      <div className="border-b border-[var(--axiom-border)] p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium tracking-wider text-[var(--axiom-text-secondary)]">
            AXIOM · RAG
          </span>
          <span className="rounded-full bg-[var(--axiom-accent)]/20 px-2 py-0.5 text-xs text-[var(--axiom-accent)]">
            9 SOURCES
          </span>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search
              size={14}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--axiom-text-muted)]"
            />
            <input
              type="text"
              placeholder="Search AXIOM workspace"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded border border-[var(--axiom-border)] bg-[var(--axiom-bg)] py-1.5 pl-8 pr-2 text-sm text-[var(--axiom-text)] placeholder:text-[var(--axiom-text-muted)] focus:border-[var(--axiom-accent)] focus:outline-none"
            />
          </div>
          <button
            type="button"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-[var(--axiom-border)] text-[var(--axiom-text-secondary)] hover:bg-white/5 hover:text-white"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-2">
        {MOCK_TREE.map((item) => (
          <TreeItem
            key={item.name}
            name={item.name}
            isDir={item.isDir}
            open={openDirs[item.name]}
            onToggle={() => toggleDir(item.name)}
            onSelect={() => {}}
          >
            {item.children?.map((child: { name: string; isDir: boolean }) => (
              <TreeItem
                key={child.name}
                name={child.name}
                isDir={child.isDir}
                onSelect={() => {}}
                level={1}
              />
            ))}
          </TreeItem>
        ))}
      </div>
      <div className="flex items-center justify-between border-t border-[var(--axiom-border)] p-2">
        <span className="text-xs text-[var(--axiom-text-muted)]">
          ⚡ {indexed}/{total} FILES NEED INDEXING
        </span>
        <button
          type="button"
          className="rounded bg-[var(--axiom-accent)] px-2 py-1 text-xs font-medium text-white hover:opacity-90"
          onClick={() => {
            setIndexed(total)
          }}
        >
          SCAN
        </button>
      </div>
    </aside>
  )
}
