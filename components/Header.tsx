'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import {usePathname} from 'next/navigation'
import {useEnglishUI} from '@/lib/dmv-ui-language'
import Image from 'next/image'
import icon from '@/lib/openaa-grid.json'
import ShareButton from '@/components/ShareButton'
import sites from '@/lib/openaa-sites.json'

export default function Header() {
  const english = useEnglishUI()
  const path = usePathname() || "/"
  const validStudyPath = /^\/(ny|california|new-jersey|pennsylvania|massachusetts|washington|texas|florida)\/(questions|practice|mock-test|signs|wrong-questions)\/?$/.test(path)
  const localeLink = english ? (path.replace(/^\/en(?=\/|$)/,"") || "/") : validStudyPath ? "/en"+path : "/en/"
  useEffect(() => { document.documentElement.lang = english ? "en" : "zh-CN" }, [english])
  const [sitesOpen, setSitesOpen] = useState(false)
  const sitesRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!sitesOpen) return
    const onDocClick = (e: MouseEvent) => {
      if (sitesRef.current && !sitesRef.current.contains(e.target as Node)) setSitesOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSitesOpen(false)
    }
    document.addEventListener('click', onDocClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [sitesOpen])

  return (
    <header className="oa-header">
      <div className="oa-header-inner">
        <Link href={english ? "/en/" : "/"} className="oa-brand focus-ring" aria-label={english ? "OpenAA DMV Home" : "OpenAA DMV 首页"}>
            <Image
              src="/logo.webp"
              alt=""
              width={34}
              height={34}
              priority
              className="block"
            />
            <span className="oa-brand-word">
              <b>
                <em>Open</em>AA
              </b>
              <span className="oa-dot" aria-hidden="true" />
              <small>
                {english ? "DMV Practice" : "DMV题库"}
              </small>
            </span>
        </Link>

        <nav className="oa-actions" aria-label={english ? "Site navigation and actions" : "网站导航与页面操作"}>
          <Link href={localeLink} className="focus-ring px-1 text-xs font-bold" lang={english ? "zh-CN" : "en"}>{english ? "中文" : "English"}</Link>
          <div className="oa-sites" ref={sitesRef}>
            <button
              type="button"
              onClick={() => setSitesOpen((v) => !v)}
              aria-expanded={sitesOpen}
              aria-controls="sitesMenu"
              aria-label={english ? "OpenAA sites" : "OpenAA 家族站点"}
              title={english ? "OpenAA sites" : "OpenAA 家族站点"}
              className="oa-icon focus-ring"
            >
              <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon }} />
            </button>
            <nav id="sitesMenu" className="oa-menu" aria-label={english ? "OpenAA sites" : "OpenAA 家族站点"} hidden={!sitesOpen} onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setSitesOpen(false) }}>
              {sites.map(site => <a key={site.id} href={site.url} aria-current={site.id === 'dmv' ? 'page' : undefined}>{english ? site.labelEn : site.label}</a>)}
            </nav>
          </div>

          <ShareButton
            title="OpenAA DMV"
            iconOnly
            header
          />
        </nav>
      </div>
    </header>
  )
}
