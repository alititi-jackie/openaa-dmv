'use client'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronLeft, ChevronUp } from 'lucide-react'
export default function GlobalNavigationButtons() {
  const router = useRouter()
  const pathname = usePathname()
  return <div className="oa-floating-navigation" style={pathname.replace(/\/$/, '').endsWith('/mock-test') ? {bottom:'calc(96px + env(safe-area-inset-bottom))'} : undefined}>
    <button type="button" className="oa-floating-button" data-oa-scroll-top="" hidden aria-label="返回顶部" title="返回顶部"><ChevronUp aria-hidden="true" /></button>
    <button hidden={pathname === '/'} type="button" className="oa-floating-button" data-oa-go-back="" onClick={() => { if (window.history.length > 1) window.history.back(); else router.push('/') }} aria-label="返回上一页" title="返回上一页"><ChevronLeft aria-hidden="true" /></button>
  </div>
}
