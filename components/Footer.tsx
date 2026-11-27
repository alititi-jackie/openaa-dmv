import Link from 'next/link'
import { dmvStates } from '@/lib/dmv-data'
import { getOpenAAUrl, NUMBERMOBI_URL, OPENAA_DMV_URL, OPENAA_TOOLS_URL } from '@/lib/site'
import InstallAppButton from '@/components/InstallAppButton'

export default function Footer() {
  const liveStates = dmvStates.filter((state) => state.status === 'live')

  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="page-shell grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="text-lg font-extrabold text-slate-950">OpenAA DMV</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
            OpenAA DMV 提供美国各州驾照题库、模拟考试、交通标志学习和官方入口整理；多数已上线内容支持中文、English 和中英对照。本站不是政府网站，正式考试规则、费用、预约和证件要求请以各州官方页面为准。
          </p>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-950">已上线州</p>
          <div className="mt-3 grid gap-2 text-sm text-slate-600">
            <Link href="/ny" className="hover:text-slate-950">
              纽约州 New York
            </Link>
            {liveStates.map((state) => (
              <Link key={state.slug} href={`/${state.slug}`} className="hover:text-slate-950">
                {state.nameZh} {state.nameEn}
              </Link>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-950">OpenAA 主站</p>
          <div className="mt-3 grid gap-2 text-sm text-slate-600">
            <a href={OPENAA_DMV_URL} className="hover:text-slate-950">纽约 DMV</a>
            <a href={getOpenAAUrl('/jobs')} className="hover:text-slate-950">招聘</a>
            <a href={getOpenAAUrl('/housing')} className="hover:text-slate-950">租房</a>
            <a href={getOpenAAUrl('/news')} className="hover:text-slate-950">生活资讯</a>
          </div>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-950">实用服务</p>
          <div className="mt-3 grid gap-2 text-sm text-slate-600">
            <a href={OPENAA_TOOLS_URL} target="_blank" rel="noopener noreferrer" className="hover:text-slate-950">OpenAA 工具库</a>
            <a href={NUMBERMOBI_URL} target="_blank" rel="noopener noreferrer" className="hover:text-slate-950">NumberMobi 美国靓号</a>
          </div>
        </div>
      </div>
      <div className="border-t border-slate-200">
        <div className="page-shell py-6 text-center text-sm leading-[1.75] text-slate-600">
          <nav aria-label="页脚导航" className="mb-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
            <Link href="/about" className="hover:underline">关于本站</Link>
            <Link href="/privacy" className="hover:underline">隐私政策</Link>
            <a href="https://go.openaa.com/feedback/?site=dmv" target="_blank" rel="noopener noreferrer" className="hover:underline">联系与反馈</a>
            <InstallAppButton variant="text" label="添加到桌面" />
          </nav>
          <nav aria-label="OpenAA 家族站点" className="mb-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5">
            <a href="https://openaa.com/" target="_blank" rel="noopener noreferrer" className="hover:underline">OpenAA · 主站</a>
            <span className="font-bold text-slate-950" aria-current="page">DMV题库</span>
            <a href="https://tools.openaa.com/" target="_blank" rel="noopener noreferrer" className="hover:underline">Tools工具</a>
            <a href="https://en.openaa.com/" target="_blank" rel="noopener noreferrer" className="hover:underline">EN英语</a>
            <a href="https://go.openaa.com/" target="_blank" rel="noopener noreferrer" className="hover:underline">Go导航</a>
            <a href="https://numbermobi.com/" target="_blank" rel="noopener noreferrer" className="hover:underline">NumberMobi · 手机靓号</a>
          </nav>
          <p className="text-xs text-slate-500">© {new Date().getFullYear()} OpenAA · DMV题库 · 驾照中文题库与模拟考试，各州规则以官方为准</p>
        </div>
      </div>
    </footer>
  )
}
