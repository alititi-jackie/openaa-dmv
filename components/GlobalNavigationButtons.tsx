'use client'
import { usePathname, useRouter } from 'next/navigation'
import { ChevronLeft, ChevronUp } from 'lucide-react'
// 悬浮返回/回顶钮全站渲染；学习面（题库/练习/标志/错题/模拟）由 globals.css 的
// data-study-surface 规则隐藏——不能按 pathname 返回 null：静态预渲染时 pathname 为空，
// 服务端与客户端渲染不一致会触发 hydration 恢复、抹掉 theme.js 写的 data-oa-theme；
// 且 floating-navigation.js 发现导航缺失时会自己重建一个。
export default function GlobalNavigationButtons() {
  const router = useRouter()
  const pathname = usePathname()
  return <div className="oa-floating-navigation">
    <button type="button" className="oa-floating-button" data-oa-scroll-top="" hidden aria-label="返回顶部" title="返回顶部"><ChevronUp aria-hidden="true" /></button>
    <button hidden={pathname === '/'} type="button" className="oa-floating-button" data-oa-go-back="" onClick={() => { if (window.history.length > 1) window.history.back(); else router.push('/') }} aria-label="返回上一页" title="返回上一页"><ChevronLeft aria-hidden="true" /></button>
  </div>
}
