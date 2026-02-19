import React from 'react'
import type { RedisKeyInfo } from '@/store/redisStore'
import { StringEditor } from './RedisTypeEditors/StringEditor'
import { HashEditor } from './RedisTypeEditors/HashEditor'
import { ListEditor } from './RedisTypeEditors/ListEditor'
import { SetEditor } from './RedisTypeEditors/SetEditor'
import { ZSetEditor } from './RedisTypeEditors/ZSetEditor'
import { StreamViewer } from './RedisTypeEditors/StreamViewer'

interface RedisValueViewerProps {
  keyInfo: RedisKeyInfo | null
  keyMeta?: { type: string; ttl: number; encoding: string; memoryBytes: number }
  value: unknown
  isLoading: boolean
  profileId: string | null
  onRefresh: () => void
  onValueChange: () => void
}

export function RedisValueViewer({
  keyInfo,
  keyMeta,
  value,
  isLoading,
  profileId,
  onRefresh,
  onValueChange,
}: RedisValueViewerProps) {
  if (!keyInfo) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center text-[var(--axiom-text-muted)] text-sm">
        Select a key to view its value
      </div>
    )
  }
  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-[var(--axiom-accent)] border-t-transparent" />
      </div>
    )
  }

  const type = keyMeta?.type || keyInfo.type
  const common = {
    profileId,
    key: keyInfo.key,
    onRefresh,
    onValueChange,
  }

  switch (type) {
    case 'string':
      return (
        <StringEditor
          value={value as { value: string | null } | null}
          {...common}
        />
      )
    case 'hash':
      return (
        <HashEditor
          value={value as { fields: { field: string; value: string }[] } | null}
          {...common}
        />
      )
    case 'list':
      return (
        <ListEditor
          value={value as { items: { index: number; value: string }[]; total: number } | null}
          {...common}
        />
      )
    case 'set':
      return (
        <SetEditor
          value={value as { nextCursor: string; members: string[] } | null}
          {...common}
        />
      )
    case 'zset':
      return (
        <ZSetEditor
          value={value as { members: { member: string; score: number }[]; total: number } | null}
          {...common}
        />
      )
    case 'stream':
      return (
        <StreamViewer
          value={value as { entries: { id: string; fields: Record<string, string> }[] } | null}
          {...common}
        />
      )
    default:
      return (
        <div className="p-4 text-sm text-[var(--axiom-text-muted)]">
          Type &quot;{type}&quot; is not editable in this view.
        </div>
      )
  }
}
