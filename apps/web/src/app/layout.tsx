import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Emoji Telephone',
  description: 'The hilarious multiplayer party game!',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1',
  themeColor: '#6366f1',
  manifest: '/manifest.json',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
