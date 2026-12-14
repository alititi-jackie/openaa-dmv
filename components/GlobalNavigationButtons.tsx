'use client'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronLeft, ChevronUp } from 'lucide-react'
// 学习面（题库/练习/标志/错题/模拟）不显示悬浮返回/回顶钮：这些页自带返回链接和底部入口，
// 悬浮钮在窄屏会压住题干与选项右边缘；模拟考试中误触返回还会直接放弃整场考试。
const STUDY_SUFFIXES = ['/mock-test', '/practice', '/signs', '/questions', '/wrong-questions']

export default function GlobalNavigationButtons() {
  const router = useRouter()
  const pathname = usePathname()
  const path = pathname.replace(/\/$/, '')
  if (STUDY_SUFFIXES.some((suffix) => path.endsWith(suffix))) return null
  return <div className="oa-floating-navigation">
    <button type="button" className="oa-floating-button" data-oa-scroll-top="" hidden aria-label="返回顶部" title="返回顶部"><ChevronUp aria-hidden="true" /></button>
    <button hidden={pathname === '/'} type="button" className="oa-floating-button" data-oa-go-back="" onClick={() => { if (window.history.length > 1) window.history.back(); else router.push('/') }} aria-label="返回上一页" title="返回上一页"><ChevronLeft aria-hidden="true" /></button>
  </div>
}
