'use client'

import {useEnglishUI} from '@/lib/dmv-ui-language'
import Link from 'next/link'
import { dmvStates } from '@/lib/dmv-data'
import InstallAppButton from '@/components/InstallAppButton'
import sites from '@/lib/openaa-sites.json'

export default function Footer() {
  const english = useEnglishUI()
  const liveStates = dmvStates.filter((state) => state.status === 'live')

  return (
    <>
      <div className="page-shell grid gap-8 py-10 sm:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="text-lg font-extrabold text-slate-950">OpenAA DMV</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
            {english ? "OpenAA DMV offers free driving knowledge questions, mock tests and road sign practice. This is not a government website. Check your state agency for official rules, fees, appointments and document requirements." : "OpenAA DMV 提供美国各州驾照题库、模拟考试、交通标志学习和官方入口整理；多数已上线内容支持中文、English 和中英对照。本站不是政府网站，正式考试规则、费用、预约和证件要求请以各州官方页面为准。"}
          </p>
        </div>
        <div>
          <p className="text-sm font-bold text-slate-950">{english ? "Available states" : "已上线州"}</p>
          <div className="mt-3 grid grid-flow-col grid-rows-4 gap-x-6 gap-y-2 text-sm text-slate-600">
            <Link href={english ? "/en/ny/mock-test/" : "/ny"} className="hover:text-slate-950">
              {english ? "New York" : "纽约州 New York"}
            </Link>
            {liveStates.map((state) => (
              <Link key={state.slug} href={english ? `/en/${state.slug}/mock-test/` : `/${state.slug}`} className="hover:text-slate-950">
                {english ? state.nameEn : `${state.nameZh} ${state.nameEn}`}
              </Link>
            ))}
          </div>
        </div>
      </div>
      <footer className="oa-footer">
          <nav aria-label={english ? "Footer navigation" : "页脚导航"} className="oa-footer-row">
            <Link href="/about" className="hover:underline">{english ? "About (Chinese)" : "关于本站"}</Link>
            <Link href="/privacy" className="hover:underline">{english ? "Privacy (Chinese)" : "隐私政策"}</Link>
            <a href="https://go.openaa.com/feedback/?site=dmv" className="hover:underline">{english ? "Feedback" : "联系与反馈"}</a>
            <InstallAppButton variant="text" label={english ? "Install app" : "添加到桌面"} />
          </nav>
          <nav aria-label={english ? "OpenAA sites" : "OpenAA 家族站点"} className="oa-footer-row">
            {sites.map(site => <a key={site.id} href={site.url} aria-current={site.id === 'dmv' ? 'page' : undefined}>{english ? site.labelEn : site.label}</a>)}
          </nav>
          <p className="oa-footer-copy">© {new Date().getFullYear()} OpenAA · {english ? "DMV practice · Official rules are set by each state" : "DMV题库 · 驾照中文题库与模拟考试，各州规则以官方为准"}</p>
    </footer>
    </>
  )
}
