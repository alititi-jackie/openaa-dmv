import type { Metadata } from 'next'
import JsonLd from '@/components/JsonLd'
import SeoArticleLayout from '@/components/SeoArticleLayout'
import { breadcrumbJsonLd, faqJsonLd, webPageJsonLd } from '@/lib/seo'

const title = '隐私政策｜OpenAA DMV'
const description =
  'OpenAA DMV 隐私政策：本站不设账号、不要求注册，不收集个人信息；练习进度、错题本等学习记录只保存在你的浏览器本地，不上传服务器。离线缓存、外部链接与反馈邮件的处理方式都在这一页说清。'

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

const intro =
  'OpenAA DMV 不设账号、不要求注册，也不会主动收集你的个人信息。这一页把本站会碰到的几件事说清：哪些数据只留在你的浏览器里、离线缓存是怎么回事、点开官方链接之后归谁管。'

const sections = [
  {
    heading: '不收集个人信息',
    paragraphs: [
      '使用本站的题库、模拟考试、交通标志练习和错题本，都不需要注册或登录，也不需要提供姓名、邮箱、电话等个人信息。本站没有用户账号系统，后台不保存任何人的学习档案。',
    ],
  },
  {
    heading: '学习记录只存在你的浏览器里',
    paragraphs: [
      '练习进度、错题本、语言选择等学习记录，只保存在你当前设备的浏览器本地存储（localStorage）里，按州分开保存，不会上传到我们的服务器。在浏览器里清除本站的站点数据，就能把这些记录全部删掉。',
      '也正因为只存在本地，换一台设备或换一个浏览器，之前的错题和进度不会跟过来。',
    ],
  },
  {
    heading: '离线缓存',
    paragraphs: [
      '为了支持离线练习，浏览器会把你打开过的页面和题库资源缓存在本地（Service Worker 缓存）。这些缓存同样只存在你的设备上，浏览器会自行管理，你也可以随时在浏览器设置里清除。',
    ],
  },
  {
    heading: '外部链接',
    paragraphs: [
      '本站整理了大量各州 DMV 官方网站、手册与预约入口等外部链接。点开之后你就离开了本站，对方如何处理信息由对方的隐私政策决定，与本站无关。',
    ],
  },
  {
    heading: '联系与反馈',
    paragraphs: [
      '通过 OpenAA 统一反馈页发来的邮件，内容和你的邮箱地址只用来处理和回复你提的问题，不作其他用途，也不会出售或转交第三方。',
    ],
  },
  {
    heading: '政策更新',
    paragraphs: ['这份政策有改动时会在本页更新公布。最后更新：2026 年 11 月 27 日。'],
  },
]

const faq = [
  {
    question: '使用 OpenAA DMV 需要注册账号吗？',
    answer: '不需要。本站没有账号系统，打开网页就能练习，学习记录只保存在你自己的浏览器本地。',
  },
  {
    question: '我的错题记录会被上传吗？',
    answer: '不会。错题本、练习进度等数据只存在你设备的浏览器本地存储里，不上传服务器，清除浏览器站点数据即可全部删除。',
  },
]

export default function PrivacyPage() {
  const path = '/privacy'
  return (
    <>
      <JsonLd data={webPageJsonLd(title, description, path)} />
      <JsonLd data={faqJsonLd(faq)} />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: '首页', path: '/' },
          { name: '隐私政策', path },
        ])}
      />
      <SeoArticleLayout
        title={title}
        intro={intro}
        practiceHref="/"
        practiceLabel="选择你的州开始练习"
        sections={sections}
        faq={faq}
        showRuleDisclaimer={false}
      />
    </>
  )
}
