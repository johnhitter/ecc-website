import type { Metadata } from 'next'
import { Noto_Sans_Bengali } from 'next/font/google'
import './globals.css'

const notoSansBengali = Noto_Sans_Bengali({
  subsets: ['bengali', 'latin'],
  weight: ['400', '500', '600', '700'],
  display: 'swap',
  variable: '--font-bengali',
})

export const metadata: Metadata = {
  manifest: '/manifest.json',
  metadataBase: new URL('https://ecc.tools'),
  title: 'ECC — AI Coding Toolkit for Claude Code',
  description:
    'Discover ECC, the open-source toolkit for Claude Code, with reusable agents, skills, hooks, and workflows for planning, testing, review, and shipping.',
  keywords: [
    'Claude Code toolkit',
    'AI coding agent toolkit',
    'coding agents',
    'engineering workflows',
    'Claude Code skills',
    'Claude Code agents',
    'এআই কোডিং টুলকিট',
    'Claude Code টুলকিট',
  ],
  alternates: {
    canonical: '/',
  },
  openGraph: {
    type: 'website',
    title: 'ECC — Engineering Toolkit for Claude Code',
    description:
      'A bilingual, open-source engineering toolkit for Claude Code: reusable agents, skills, hooks, and workflows.',
    url: '/',
    siteName: 'Everything Claude Code',
    locale: 'bn_BD',
    alternateLocale: ['en_US'],
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'ECC — Bengali and English engineering workflows for Claude Code',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ECC — AI Coding Toolkit for Claude Code',
    description:
      'Plan, test, review, and ship with reusable coding agents and engineering workflows.',
    images: ['/opengraph-image'],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="bn" className={notoSansBengali.variable}>
      <body>{children}</body>
    </html>
  )
}
