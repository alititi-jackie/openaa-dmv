import type { Metadata } from 'next'
import JsonLd from '@/components/JsonLd'
import SeoArticleLayout from '@/components/SeoArticleLayout'
import about from '@/lib/openaa-about.json'
import sites from '@/lib/openaa-sites.json'
import { breadcrumbJsonLd, faqJsonLd, webPageJsonLd } from '@/lib/seo'

const title = '关于本站｜OpenAA DMV 美国驾照中文题库'
const description =
  'OpenAA DMV 是面向在美华人的美国驾照笔试学习平台，提供各州中文题库、模拟考试、交通标志练习及官方办事入口。'

export const metadata: Metadata = {
  title,
  description,
  keywords: ['OpenAA DMV', 'openaadmv', 'openaa dmv', 'dmvopenaa', 'dmv openaa', 'openaadmv.com', '美国 DMV 中文', 'DMV 中文题库'],
  alternates: { canonical: '/about' },
  openGraph: {
    type: 'article',
    title,
    description,
    url: '/about',
  },
}

const intro = 'OpenAA DMV 题库是 OpenAA 系列网站之一，帮助在美华人学习各州驾照笔试知识、模拟考试及交通标志。'

const sections = [
  {
    heading: 'OpenAA DMV 是什么',
    paragraphs: [
      'OpenAA DMV 是一个免费的美国 DMV 驾照笔试在线学习平台，主要服务在美华人。平台按州整理驾照笔试规则，提供中文题库、在线模拟考试、交通标志辨认和错题本，多数州还支持 English 英文版与中英对照练习。',
      '本站根据各州公开驾驶手册等资料整理学习内容，并提供中文解释，帮助第一次在美国考驾照的用户理解道路规则。',
    ],
  },
  {
    heading: '平台能做什么',
    paragraphs: ['OpenAA DMV 目前覆盖 8 个州，每个州都包含以下学习模块：'],
    bullets: [
      '中文题库：按道路规则、安全驾驶、交通标志分类练习，附答案解析',
      '模拟考试：按各州学习模式组卷、计时、评分，练习设置不等于正式考试安排',
      '交通标志：标志图形辨认专项练习',
      '错题本：自动收录做错的题，考前集中复习',
      '官方入口：各州 DMV 官网、手册与预约链接，方便核对最新政策',
    ],
  },
  {
    heading: '使用说明及数据保存',
    paragraphs: ['独立题库无需登录即可学习，部分学习记录保存在当前浏览器。纽约州还提供 OpenAA 主站登录版，请按对应版本的说明使用账户和学习记录，两者不默认自动同步。','本站提供中文学习内容，不代表各州正式考试都提供中文。本站并非政府或 DMV 官方网站，也不办理考试预约及证件申请；正式考试规则、语言、费用及办事要求以各州官方机构最新公布为准。'],
  },
  {
    heading: '适合哪些人',
    paragraphs: [
      '刚到美国、需要考驾照的华人新移民；在美国多年但一直没考驾照的人；英文阅读吃力、希望用中文备考笔试的人；以及帮家人（比如父母）准备考试的人。',
      '笔试通过后，路考预约、车辆登记等手续仍需通过各州 DMV 官方渠道办理，本站提供官方入口方便跳转。',
    ],
  },
]

const faq = [
  {
    question: '本站的域名是什么？',
    answer:
      '本站正式地址是 dmv.openaa.com，openaadmv.com 为备用跳转域名。它们不是美国政府网站。',
  },
  {
    question: 'OpenAA DMV 收费吗？',
    answer:
      '本站的题库、模拟考试等学习功能免费使用。DMV 官方收取的考试费、驾照工本费需在 DMV 缴纳，与本站无关。',
  },
  {
    question: '覆盖哪些州？',
    answer:
      '目前覆盖纽约、加州、新泽西、宾夕法尼亚、马萨诸塞、华盛顿、德州、佛罗里达 8 个州，每个州都有独立的中文题库与模拟考试。',
  },
]

export default function AboutPage() {
  const path = '/about'
  return (
    <>
      <JsonLd data={webPageJsonLd(title, description, path)} />
      <JsonLd data={faqJsonLd(faq)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: '关于 OpenAA DMV', path },
        ])}
      />
      <SeoArticleLayout
        title="关于本站"
        intro={intro}
        practiceHref="/"
        practiceLabel="选择你的州开始练习"
        sections={sections}
        faq={faq}
        showRuleDisclaimer={false}
        afterFaq={<>
          <section className="mt-9"><h2>纽约 DMV 登录版</h2><p><a href="https://openaa.com/dmv">打开 OpenAA 主站纽约 DMV 登录版</a>，查看账户相关学习功能。</p></section>
          <section className="oa-about-openaa">
            <h2>{about.zh.heading}</h2><p><strong>{about.zh.tagline}</strong></p>
            <p><a href={sites.find(site => site.id === 'main')?.url}>{about.zh.mainLabel}</a> {about.zh.intro}</p>
            {about.zh.paragraphs.map(p => <p key={p}>{p}</p>)}
            <h2>{about.zh.sitesHeading}</h2><ul>{sites.map(site => <li key={site.id}><a href={site.url}>{site.label}</a> — {site.description}</li>)}</ul>
          </section>
          <section><h2>联系我们</h2><p>题目纠错、学习建议及功能反馈，请通过<a href="https://go.openaa.com/feedback/?site=dmv">联系与反馈</a>告诉我们。</p></section>
        </>}
      />
    </>
  )
}
