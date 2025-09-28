import './globals.css'
import type { Metadata } from 'next'
import TopBar from '@/components/TopBar'

export const metadata: Metadata = {
  title: 'VND/USDT P2P Aggregator',
  description: 'Real-time P2P cryptocurrency aggregation platform for VND/USDT trading pairs',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-white">
        <TopBar />
        <main className="min-h-screen bg-gradient-to-br from-gray-900 to-black">
          {children}
        </main>
      </body>
    </html>
  )
}
