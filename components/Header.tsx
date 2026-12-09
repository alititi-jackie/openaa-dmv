'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import icon from '@/lib/openaa-grid.json'
import ShareButton from '@/components/ShareButton'
import sites from '@/lib/openaa-sites.json'

export default function Header() {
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
        <Link href="/" className="oa-brand focus-ring" aria-label="OpenAA DMV 首页">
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
                DMV题库
              </small>
            </span>
        </Link>

        <nav className="oa-actions" aria-label="网站导航与页面操作">
          <div className="oa-sites" ref={sitesRef}>
            <button
              type="button"
              onClick={() => setSitesOpen((v) => !v)}
              aria-expanded={sitesOpen}
              aria-controls="sitesMenu"
              aria-label="OpenAA 家族站点"
              title="OpenAA 家族站点"
              className="oa-icon focus-ring"
            >
              <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon }} />
            </button>
            <nav id="sitesMenu" className="oa-menu" aria-label="OpenAA 家族站点" hidden={!sitesOpen} onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setSitesOpen(false) }}>
              {sites.map(site => <a key={site.id} href={site.url} aria-current={site.id === 'dmv' ? 'page' : undefined} target={site.id === 'dmv' ? undefined : '_blank'} rel={site.id === 'dmv' ? undefined : 'noopener noreferrer'}>{site.label}</a>)}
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
