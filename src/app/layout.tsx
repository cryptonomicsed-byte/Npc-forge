import type { Metadata } from 'next'
import Header from '@/components/Header'
import { Providers } from './providers'
import './globals.css'

export const metadata: Metadata = {
  title: 'Mythics - NPC Forge',
  description: 'Mint your living NPC in 19 seconds',
  keywords: ['NFT', 'NPC', 'Sui', 'Blockchain', 'AI', 'Avatar'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-dark-900 text-white">
        <Providers>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  )
}
