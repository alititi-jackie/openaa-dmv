'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import ShareButton from '@/components/ShareButton'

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
    <header className="sticky top-0 z-50 border-b border-[#e5e7eb] bg-white/95 backdrop-blur-[12px]">
      <div className="mx-auto flex min-h-[56px] max-w-[1040px] items-center justify-between gap-3 px-4 py-2 max-[760px]:gap-2 max-[760px]:px-3 max-[390px]:gap-1.5 max-[390px]:px-2.5">
        <Link href="/" className="focus-ring shrink-0 text-[#0f172a]" aria-label="OpenAA DMV 首页">
          <span className="inline-flex flex-row flex-nowrap items-center gap-2.5 whitespace-nowrap">
            <Image
              src="/openaa-logo.png"
              alt=""
              width={34}
              height={34}
              priority
              className="block h-[34px] w-[34px] shrink-0 rounded-full max-[760px]:h-8 max-[760px]:w-8"
            />
            <span className="inline-flex flex-row flex-nowrap items-center gap-[7px] whitespace-nowrap max-[760px]:gap-1.5 max-[390px]:gap-[5px]">
              <span className="inline-block shrink-0 whitespace-nowrap text-[19px] font-extrabold leading-none tracking-[-0.5px] text-[#111] max-[760px]:text-[18px] max-[390px]:text-[17px]">
                <em className="not-italic text-[#2563eb]">Open</em>AA
              </span>
              <span className="h-1 w-1 shrink-0 rounded-full bg-[#9ca3af]" aria-hidden="true" />
              <small className="inline-block shrink-0 whitespace-nowrap text-[13px] font-normal leading-[1.3] text-[#6b7280] max-[760px]:text-[12px] max-[390px]:text-[11px]">
                DMV题库
              </small>
            </span>
          </span>
        </Link>

        <nav className="flex shrink-0 items-center gap-1.5 max-[760px]:gap-0.5" aria-label="网站导航与页面操作">
          <div className="sites-wrap" ref={sitesRef}>
            <button
              type="button"
              onClick={() => setSitesOpen((v) => !v)}
              aria-expanded={sitesOpen}
              aria-controls="sitesMenu"
              aria-label="OpenAA 家族站点"
              title="OpenAA 家族站点"
              className="focus-ring inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-transparent bg-transparent text-[#52525b] transition-colors hover:border-[#e5e7eb] hover:text-[#2563eb]"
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
            <nav id="sitesMenu" className="sites-menu" aria-label="OpenAA 家族站点" hidden={!sitesOpen} onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setSitesOpen(false) }}>
              <a href="https://openaa.com/" target="_blank" rel="noopener noreferrer">OpenAA</a>
              <a href="https://go.openaa.com/" target="_blank" rel="noopener noreferrer">Go导航</a>
              <a href="https://en.openaa.com/" target="_blank" rel="noopener noreferrer">EN英语</a>
              <a className="sites-self" href="https://dmv.openaa.com/" aria-current="page">DMV题库</a>
              <a href="https://tools.openaa.com/" target="_blank" rel="noopener noreferrer">Tools工具</a>
              <a href="https://number.openaa.com/" target="_blank" rel="noopener noreferrer">Number手机靓号</a>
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
