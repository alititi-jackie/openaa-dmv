'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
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
          <span className="oa-brand">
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
                <em className="not-italic text-[#2563eb]">Open</em>AA
              </b>
              <span className="oa-dot" aria-hidden="true" />
              <small>
                DMV题库
              </small>
            </span>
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
              <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="3" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="3" width="7" height="7" rx="1.5" />
              <rect x="14" y="14" width="7" height="7" rx="1.5" />
              <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
            </button>
            <nav id="sitesMenu" className="oa-menu" aria-label="OpenAA 家族站点" hidden={!sitesOpen} onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setSitesOpen(false) }}>
              {sites.map(site => <a key={site.id} href={site.url} aria-current={site.id === 'dmv' ? 'page' : undefined} target={site.id === 'dmv' ? undefined : '_blank'} rel={site.id === 'dmv' ? undefined : 'noopener noreferrer'}>{site.label}</a>)}
            </nav>
          </div>

          <ShareButton
            title="OpenAA DMV"
            iconOnly
            className="!h-11 !w-11 !shrink-0 !rounded-[10px] !border-transparent !bg-transparent !p-0 !text-[#52525b] hover:!border-[#e5e7eb] hover:!text-[#2563eb]"
          />
        </nav>
      </div>
    </header>
  )
}
