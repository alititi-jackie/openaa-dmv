'use client'

import {useDmvUI} from '@/lib/dmv-ui-language'
import { useState } from 'react'
import icon from '@/lib/openaa-share.json'
import { Check, Share2 } from 'lucide-react'

export default function ShareButton({ title, text, className = '', iconOnly = false, header = false }: { title: string; text?: string; className?: string; iconOnly?: boolean; header?: boolean }) {
  const t = useDmvUI()
  const [copied, setCopied] = useState(false)

  async function share() {
    const url = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({ title, text, url })
        return
      }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      try {
        await navigator.clipboard.writeText(url)
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1800)
      } catch {}
    }
  }

  return (
    <button type="button" onClick={share} className={header ? `oa-icon focus-ring ${className}` : `focus-ring inline-flex items-center justify-center rounded-md border border-slate-300 bg-white text-sm font-black text-slate-700 transition hover:bg-slate-50 ${iconOnly ? 'h-10 w-10 shrink-0' : 'px-4 py-2.5'} ${className}`} aria-label={copied ? t("链接已复制","Link copied") : t(`分享${title}`,`Share ${title}`)} title={copied ? t("链接已复制","Link copied") : t("分享","Share")}>
      {copied ? <Check size={17} className="text-green-700" /> : header ? <span aria-hidden="true" dangerouslySetInnerHTML={{ __html: icon }} /> : <Share2 size={17} strokeWidth={2} className={iconOnly ? '' : 'mr-1.5'} />}
      {iconOnly ? <span className="sr-only" aria-live="polite">{copied ? t("链接已复制","Link copied") : t("分享","Share")}</span> : copied ? t("链接已复制","Link copied") : t("分享","Share")}
    </button>
  )
}
