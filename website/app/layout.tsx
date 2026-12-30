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
  title: 'ECC — কোডের চারপাশের ইঞ্জিনিয়ারিং সিস্টেম',
  description:
    'Claude Code-এর জন্য production-ready open-source engineering toolkit। পরিকল্পনা, টেস্ট, রিভিউ—একটি ধারাবাহিক workflow-তে।',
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
