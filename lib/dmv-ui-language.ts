'use client'
import { usePathname } from 'next/navigation'

export function useEnglishUI() {
  const pathname = usePathname()
  return pathname === '/en' || Boolean(pathname?.startsWith('/en/'))
}

export function useDmvUI() {
  const english = useEnglishUI()
  return (zh: string, en: string) => english ? en : zh
}
export const categoryEnglish = { rules: 'Traffic rules', signs: 'Road signs', safety: 'Safe driving', documents: 'Licensing and documents' } as const
