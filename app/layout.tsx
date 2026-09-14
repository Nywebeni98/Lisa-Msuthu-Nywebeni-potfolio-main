import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Lisa Msuthu Nywebeni — Creative Developer',
  description: 'The portfolio of Lisa Msuthu Nywebeni, a creative developer and problem solver.',
  generator: 'v0.app',
}

export const viewport: Viewport = { colorScheme: 'dark light', themeColor: '#11142a' }

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}{process.env.NODE_ENV === 'production' && <Analytics />}</body></html>
}
