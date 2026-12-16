import type { Metadata, Viewport } from 'next'
import './globals.css'
import Script from 'next/script'
import NavProgress from '@/components/NavProgress'
import StorageNotice from '@/components/StorageNotice'
import ServiceWorkerRegister from '@/components/ServiceWorkerRegister'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import GlobalNavigationButtons from '@/components/GlobalNavigationButtons'
import { SITE_URL } from '@/lib/site'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: '美国 DMV 驾照题库｜中文 English 中英对照练习 - OpenAA DMV',
    template: '%s | OpenAA DMV',
  },
  description: '美国各州 DMV 驾照笔试学习平台。按州练习题库、模拟考试、交通标志和错题，多数已上线州支持中文、English 和中英对照，并提供官方 DMV 入口。',
  keywords: ['DMV中文题库', '美国驾照中文考试', 'DMV中文考试', 'Permit中文题库', '美国驾照笔试', 'DMV模拟考试', 'DMV English practice', 'DMV中英对照', 'OpenAA DMV'],
  manifest: '/manifest.webmanifest',
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'zh_CN',
    siteName: 'OpenAA DMV',
    url: SITE_URL,
    title: '美国 DMV 驾照题库｜中文 English 中英对照练习 - OpenAA DMV',
    description: '选择考试州，开始驾照题库、模拟考试和交通标志学习，多数州支持中文、English 和中英对照。',
    images: [{ url: '/openaa-logo.png', width: 180, height: 180, alt: 'OpenAA DMV' }],
  },
  twitter: {
    card: 'summary',
    title: '美国 DMV 驾照题库 - OpenAA DMV',
    description: '美国各州 DMV 驾照笔试题库、模拟考试和交通标志学习。',
    images: ['/openaa-logo.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1 },
  },
  icons: {
    icon: [
      { url: '/favicon/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: { url: '/favicon/apple-touch-icon.png', sizes: '180x180' },
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="oa-layout" suppressHydrationWarning>
      <head>
        <link rel="stylesheet" href="/openaa-ui/tokens.css" />
        <link rel="stylesheet" href="/openaa-ui/layout.css" />
        <link rel="stylesheet" href="/openaa-ui/header.css" />
        <link rel="stylesheet" href="/openaa-ui/footer.css" />
        <link rel="stylesheet" href="/openaa-ui/navigation.css" />
        <link rel="stylesheet" href="/openaa-ui/subnav.css" />
        <link rel="stylesheet" href="/openaa-ui/controls.css" />
        <link rel="stylesheet" href="/openaa-ui/content.css" />
        <link rel="stylesheet" href="/openaa-ui/feedback.css" />
        <link rel="stylesheet" href="/openaa-ui/dialog.css" />
        <link rel="stylesheet" href="/openaa-ui/lightbox.css" />
        <link rel="stylesheet" href="/openaa-ui/install.css" />
        <link rel="stylesheet" href="/openaa-ui/floating-navigation.css" />
        <link rel="stylesheet" href="/openaa-ui/themes/theme.css" />
        <Script src="/openaa-ui/themes/config.js" strategy="beforeInteractive" />
        <Script src="/openaa-ui/themes/theme.js" strategy="beforeInteractive" />
      </head>
      <body>
        <Script src="/openaa-ui/scripts/install.js" strategy="afterInteractive" />
        <NavProgress />
        <Script src="https://openaa.com/analytics/tracker.js" strategy="afterInteractive" />
        <Header />
        <StorageNotice />
        <main>{children}</main>
        <Footer />
        <GlobalNavigationButtons />
        <Script src="/openaa-ui/floating-navigation.js" strategy="afterInteractive" />
        <Script src="/openaa-ui/toast.js" strategy="afterInteractive" />
        <Script src="/openaa-ui/scripts/actions.js" strategy="afterInteractive" />
        <Script src="/openaa-ui/dialog.js" strategy="afterInteractive" />
        <Script src="/openaa-ui/lightbox.js" strategy="afterInteractive" />
        <ServiceWorkerRegister />
      </body>
    </html>
  )
}
