'use client'

import Link from 'next/link'
import { useSuiWallet } from '@/hooks/useSuiWallet'

export default function Header() {
  const { address, connected, connect, disconnect } = useSuiWallet()

  const truncateAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`
  }

  return (
    <header className="fixed top-0 w-full z-50 bg-dark-900 bg-opacity-80 backdrop-blur-md border-b border-glow-purple border-opacity-20">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="text-2xl font-bold bg-gradient-to-r from-glow-purple via-glow-cyan to-glow-pink bg-clip-text text-transparent">
            ⚔️ Mythics
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <Link href="/" className="text-sm font-medium hover:text-glow-cyan transition">
            Home
          </Link>
          <Link href="/create" className="text-sm font-medium hover:text-glow-cyan transition">
            Create
          </Link>
          <Link href="/dashboard" className="text-sm font-medium hover:text-glow-cyan transition">
            Dashboard
          </Link>
          <Link href="/marketplace" className="text-sm font-medium hover:text-glow-cyan transition">
            Marketplace
          </Link>
        </nav>

        {connected && address ? (
          <button
            onClick={disconnect}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-glow-purple to-glow-pink text-white text-sm font-semibold hover:shadow-glow-purple transition"
          >
            {truncateAddress(address)}
          </button>
        ) : (
          <button
            onClick={connect}
            className="px-4 py-2 rounded-lg bg-gradient-to-r from-glow-cyan to-glow-emerald text-white text-sm font-semibold hover:shadow-glow-cyan transition"
          >
            Connect Wallet
          </button>
        )}
      </div>
    </header>
  )
}
