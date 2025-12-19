'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useSuiWallet } from '@/hooks/useSuiWallet'
import QRCode from 'qrcode.react'

interface LaunchStepProps {
  data: any
  onBack: () => void
}

export default function LaunchStep({ data, onBack }: LaunchStepProps) {
  const { address, connected, connect } = useSuiWallet()
  const [minting, setMinting] = useState(false)
  const [minted, setMinted] = useState<{
    suiObjectId: string
    transactionDigest: string
  } | null>(null)

  const MINT_COST = 0.01

  const handleMint = async () => {
    if (!connected || !address) {
      await connect()
      return
    }

    setMinting(true)
    try {
      // Simulate mint transaction
      await new Promise((resolve) => setTimeout(resolve, 2000))

      const mockResult = {
        suiObjectId: '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
        transactionDigest: '0x' + Array(64).fill(0).map(() => Math.floor(Math.random() * 16).toString(16)).join(''),
      }

      setMinted(mockResult)
    } catch (error) {
      console.error('Mint failed:', error)
    } finally {
      setMinting(false)
    }
  }

  if (minted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-2xl mx-auto space-y-6"
      >
        {/* Success popup */}
        <div className="rounded-xl overflow-hidden bg-gradient-to-br from-dark-800 to-dark-900 border-2 border-glow-emerald p-8 space-y-6">
          <div className="text-center space-y-2">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.6, repeat: Infinity }}
              className="text-6xl inline-block"
            >
              ✨
            </motion.div>
            <h2 className="text-3xl font-bold text-white">Congratulations!</h2>
            <p className="text-glow-cyan">Your NPC has been minted successfully!</p>
          </div>

          {/* NPC Card */}
          <motion.div
            className="rounded-lg overflow-hidden bg-dark-700 border border-glow-purple border-opacity-30 p-4 space-y-3"
            whileHover={{ borderColor: '#c084fc' }}
          >
            <div className="h-40 rounded-lg overflow-hidden bg-dark-600">
              <img
                src={data.avatarUrl}
                alt={data.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white">{data.name}</h3>
              <p className="text-sm text-glow-cyan">{data.description}</p>
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="text-center p-2 bg-dark-600 rounded">
                <p className="text-glow-purple font-bold">{data.personality.chatty}%</p>
                <p className="text-gray-400">Chatty</p>
              </div>
              <div className="text-center p-2 bg-dark-600 rounded">
                <p className="text-glow-cyan font-bold">{data.personality.genius}%</p>
                <p className="text-gray-400">Genius</p>
              </div>
              <div className="text-center p-2 bg-dark-600 rounded">
                <p className="text-glow-pink font-bold">{data.personality.friendly}%</p>
                <p className="text-gray-400">Friendly</p>
              </div>
            </div>
          </motion.div>

          {/* Transaction Details */}
          <motion.div className="space-y-3 p-4 rounded-lg bg-dark-700 border border-glow-cyan border-opacity-30">
            <h4 className="font-bold text-white text-sm">Transaction Details</h4>

            <div className="space-y-2 text-xs">
              <div>
                <p className="text-gray-400">Sui Object ID</p>
                <p className="text-glow-cyan font-mono break-all">{minted.suiObjectId}</p>
              </div>

              <div>
                <p className="text-gray-400">Transaction Digest</p>
                <p className="text-glow-cyan font-mono break-all">{minted.transactionDigest}</p>
              </div>
            </div>
          </motion.div>

          {/* QR Code for Import */}
          <motion.div className="flex flex-col items-center space-y-3">
            <p className="text-sm font-semibold text-white">Scan to Import into Games</p>
            <div className="p-3 bg-white rounded-lg">
              <QRCode value={`sui://npc/${minted.suiObjectId}`} size={200} />
            </div>
            <p className="text-xs text-gray-400 text-center">
              Use this QR code to instantly import your NPC into Overworld, Cosmocadia, or other games.
            </p>
          </motion.div>

          {/* Share buttons */}
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="flex-1 py-3 px-4 rounded-lg bg-glow-cyan bg-opacity-20 text-glow-cyan hover:bg-opacity-40 transition font-semibold text-sm"
            >
              📱 Share on Twitter
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              className="flex-1 py-3 px-4 rounded-lg bg-glow-purple bg-opacity-20 text-glow-purple hover:bg-opacity-40 transition font-semibold text-sm"
            >
              📋 Copy Link
            </motion.button>
          </div>

          {/* Navigation */}
          <div className="flex gap-2">
            <motion.button
              onClick={() => window.location.href = '/dashboard'}
              whileHover={{ scale: 1.05 }}
              className="flex-1 py-3 px-4 rounded-lg bg-gradient-to-r from-glow-emerald to-glow-cyan text-white font-semibold transition"
            >
              Go to Dashboard
            </motion.button>
            <motion.button
              onClick={() => window.location.href = '/marketplace'}
              whileHover={{ scale: 1.05 }}
              className="flex-1 py-3 px-4 rounded-lg bg-gradient-to-r from-glow-purple to-glow-pink text-white font-semibold transition"
            >
              Browse Marketplace
            </motion.button>
          </div>
        </div>
      </motion.div>
    )
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h2 className="text-3xl font-bold text-white mb-2">Step 3: Launch Your NPC</h2>
        <p className="text-glow-cyan">Mint it as an NFT on Sui blockchain</p>
      </div>

      {/* Mint Cost */}
      <motion.div className="rounded-xl overflow-hidden bg-gradient-to-br from-dark-800 to-dark-900 border-2 border-glow-purple p-6 space-y-4">
        <h3 className="text-2xl font-bold text-white text-center">Mint Cost</h3>

        <div className="text-center space-y-2">
          <div className="text-5xl font-bold bg-gradient-to-r from-glow-cyan to-glow-emerald bg-clip-text text-transparent">
            {MINT_COST} SUI
          </div>
          <p className="text-sm text-gray-400">
            ~${(MINT_COST * 0.73).toFixed(2)} (at $73/SUI)
          </p>
        </div>

        {/* Wallet connection */}
        {!connected || !address ? (
          <motion.button
            onClick={connect}
            whileHover={{ scale: 1.05 }}
            className="w-full py-4 px-6 rounded-lg bg-gradient-to-r from-glow-cyan to-glow-emerald text-white font-bold text-lg hover:shadow-glow-cyan transition"
          >
            🔗 Connect Sui Wallet
          </motion.button>
        ) : (
          <div className="p-3 rounded-lg bg-glow-emerald bg-opacity-10 border border-glow-emerald">
            <p className="text-xs text-glow-emerald">
              ✓ Wallet connected: {address.slice(0, 6)}...{address.slice(-4)}
            </p>
          </div>
        )}

        {/* Big mint button */}
        <motion.button
          onClick={handleMint}
          disabled={!connected || minting}
          whileHover={connected && !minting ? { scale: 1.05 } : {}}
          className={`w-full py-4 px-6 rounded-lg font-bold text-lg transition ${
            connected && !minting
              ? 'bg-gradient-to-r from-glow-purple to-glow-pink text-white hover:shadow-glow-purple'
              : 'bg-dark-700 text-gray-500 cursor-not-allowed'
          }`}
        >
          {minting ? '⏳ Minting...' : '🚀 Mint Soul'}
        </motion.button>
      </motion.div>

      {/* What happens next */}
      <motion.div className="rounded-xl bg-dark-800 border border-glow-cyan border-opacity-30 p-6 space-y-4">
        <h3 className="font-bold text-white flex items-center gap-2">
          <span>📋</span> What Happens Next
        </h3>

        <div className="space-y-3">
          {[
            { num: '1', icon: '⛓️', text: 'Your NPC is minted as an NFT on Sui blockchain' },
            { num: '2', icon: '🎮', text: 'Get a QR code to import it into games like Overworld' },
            { num: '3', icon: '🤖', text: 'Your NPC AI brain activates with RAG memory' },
            { num: '4', icon: '💰', text: 'List it on the marketplace for others to buy' },
          ].map((item) => (
            <motion.div
              key={item.num}
              className="flex gap-3 p-3 rounded-lg bg-dark-700 hover:bg-dark-600 transition"
              whileHover={{ x: 4 }}
            >
              <span className="text-2xl flex-shrink-0">{item.icon}</span>
              <div>
                <p className="font-semibold text-white text-sm">{item.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Navigation */}
      <div className="flex justify-between gap-4">
        <motion.button
          onClick={onBack}
          className="px-8 py-3 rounded-lg bg-dark-700 text-gray-300 font-semibold hover:bg-dark-600 transition"
          whileHover={{ scale: 1.05 }}
        >
          ← Back
        </motion.button>
      </div>
    </div>
  )
}
