import type { Metadata } from 'next'
import { Cormorant_Garamond, DM_Sans } from 'next/font/google'
import './globals.css'

const display = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-display',
})

const body = DM_Sans({
  subsets: ['latin'],
  variable: '--font-body',
})

export const metadata: Metadata = {
  title: 'Aura — AI Companion',
  description: 'Create your perfect AI companion. Connect, chat, and grow together.',
  openGraph: {
    title: 'Aura — AI Companion',
    description: 'Your ideal AI companion awaits.',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="font-body bg-[#060614] text-white antialiased">
        {children}
      </body>
    </html>
  )
}
