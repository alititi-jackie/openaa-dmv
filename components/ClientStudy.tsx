'use client'

import { useDmvUI } from '@/lib/dmv-ui-language'

import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}
const clientSnapshot = () => true
const serverSnapshot = () => false

// Local learning state is read only after hydration; server and first client render match.
export default function ClientStudy({ children, fallback }: { children: React.ReactNode; fallback?: React.ReactNode }) {
  const t = useDmvUI()
  const ready = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot)
  return ready ? children : fallback ?? <p role="status" className="card p-4 text-sm text-slate-600">{t("正在读取学习记录…", "Loading study records…")}</p>
}
