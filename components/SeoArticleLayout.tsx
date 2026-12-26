import Link from 'next/link'
import type { ReactNode } from 'react'
import StatePracticeLinks from './StatePracticeLinks'

type FaqItem = { question: string; answer: string }
type Section = { heading: string; paragraphs: string[]; bullets?: string[] }

type Props = {
  title: string
  intro: string
  practiceHref: string
  practiceLabel: string
  sections: Section[]
  faq: FaqItem[]
  officialName?: string
  stateBasePath?: string
  currentSlug?: string
  // 考试规则免责声明：只在考试/指南类文章显示。隐私政策、关于本站等页面
  // 与考试规则无关，不应出现“请以官方 DMV 最新公布的信息为准”这类话。
  showRuleDisclaimer?: boolean
  afterFaq?: ReactNode
}

export default function SeoArticleLayout({ title, intro, practiceHref, practiceLabel, sections, faq, officialName = 'New York State DMV', stateBasePath, currentSlug, showRuleDisclaimer = true, afterFaq }: Props) {
  return (
    <article className="oa-content bg-white py-6 sm:py-10">
      <div className="page-shell max-w-3xl">
        <header>
          <h1>{title}</h1>
          <p className="mt-4">{intro}</p>
          <Link
            href={practiceHref}
            className="mt-5 inline-flex min-h-14 items-center justify-center rounded-xl bg-[#1a73e8] px-6 py-3.5 text-xl font-extrabold shadow-sm transition hover:bg-[#1765cc]"
            style={{ color: '#fff' }}
          >
            {practiceLabel}
          </Link>
        </header>

        <div className="mt-9 space-y-9">
          {sections.map((section) => (
            <section key={section.heading}>
              <h2>{section.heading}</h2>
              <div className="mt-3">
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
                {section.bullets?.length ? (
                  <ul className="list-disc">
                    {section.bullets.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                ) : null}
              </div>
            </section>
          ))}
        </div>

        <section className="mt-10 border-t border-slate-200 pt-8">
          <h2>常见问题</h2>
          <div className="mt-4 space-y-5">
            {faq.map((item) => (
              <div key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </div>
            ))}
          </div>
        </section>

        {afterFaq}

        <footer className="mt-10 border-t border-slate-200 pt-6">
          {showRuleDisclaimer ? <p className="text-sm leading-6 text-slate-500">考试规则、语言和办事要求可能调整，正式考试前请以 {officialName} 最新公布的信息为准。</p> : null}
          <Link href="/" className="mt-4 inline-flex font-bold text-blue-700 hover:text-blue-800">选择其他州练习 →</Link>
        </footer>

        {stateBasePath ? <StatePracticeLinks basePath={stateBasePath} current={currentSlug} embedded /> : null}
      </div>
    </article>
  )
}
