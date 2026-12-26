import type { Metadata } from 'next'
import JsonLd from '@/components/JsonLd'
import privacy from '@/lib/openaa-privacy.json'
import { breadcrumbJsonLd, webPageJsonLd } from '@/lib/seo'

const title = '隐私政策｜OpenAA DMV'
const description = 'OpenAA DMV 隐私政策：学习记录、本地数据、访问统计及第三方服务的信息处理方式。'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/privacy' },
  openGraph: {
    type: 'article',
    title,
    description,
    url: '/privacy',
  },
}

const copy = privacy.zh
const policy = copy.sites.dmv
const sections = policy.sections.map(key => copy.blocks[key as keyof typeof copy.blocks])

export default function PrivacyPage() {
  const path = '/privacy'
  return (
    <>
      <JsonLd data={webPageJsonLd(title, description, path)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: '隐私政策', path },
        ])}
      />
      <article className="oa-content py-6 sm:py-10"><div className="page-shell max-w-3xl"><h1>{copy.title}</h1><p>{copy.updatedLabel}：<time dateTime={copy.updated}>{copy.updated}</time></p><p>{policy.intro}</p>{sections.map(section => <section key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map(p => <p key={p}>{p}</p>)}</section>)}<p><a href="https://go.openaa.com/feedback/?site=dmv">{copy.feedbackLabel}</a> · <a href="https://openaa.com/privacy">{copy.mainLabel}</a></p></div></article>
    </>
  )
}
