'use client'

import { useEffect, useState } from 'react'
import NPCCard from './NPCCard'
import { NPC } from '@/lib/supabase'
import { motion } from 'framer-motion'

// Sample data
const SAMPLE_NPCS: NPC[] = [
  {
    id: '1',
    creator_id: 'user1',
    name: 'Eldoria',
    description: 'Ancient elf mage with cryptic knowledge',
    avatar_url: 'https://avatars.readyplayerme.com/1.png',
    animation_urls: [],
    personality: { friendly: 65, chatty: 70, genius: 95 },
    world_sense: ['News Junkie', 'Crypto Whisperer'],
    secrets: 'Knows ancient secrets',
    sui_object_id: '0x1234567890abcdef',
    mint_timestamp: new Date().toISOString(),
    wallet_address: '0xabcd...',
    transaction_digest: 'txn_123',
    marketplace_price: 0.05,
    is_listed: true,
    interaction_count: 342,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: '2',
    creator_id: 'user2',
    name: 'Zyx',
    description: 'Cyberpunk AI with a poker face',
    avatar_url: 'https://avatars.readyplayerme.com/2.png',
    animation_urls: [],
    personality: { friendly: 30, chatty: 40, genius: 88 },
    world_sense: ['Crypto Whisperer'],
    secrets: 'Remembers every transaction',
    sui_object_id: '0xabcdef1234567890',
    mint_timestamp: new Date(Date.now() - 3600000).toISOString(),
    wallet_address: '0xabce...',
    transaction_digest: 'txn_124',
    marketplace_price: null,
    is_listed: false,
    interaction_count: 156,
    created_at: new Date(Date.now() - 3600000).toISOString(),
    updated_at: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: '3',
    creator_id: 'user3',
    name: 'Torvin',
    description: 'Friendly dwarf blacksmith and storyteller',
    avatar_url: 'https://avatars.readyplayerme.com/3.png',
    animation_urls: [],
    personality: { friendly: 92, chatty: 85, genius: 60 },
    world_sense: ['News Junkie', 'Sports Sage'],
    secrets: 'Has a hidden treasure map',
    sui_object_id: '0x567890abcdef1234',
    mint_timestamp: new Date(Date.now() - 7200000).toISOString(),
    wallet_address: '0xabcf...',
    transaction_digest: 'txn_125',
    marketplace_price: 0.02,
    is_listed: true,
    interaction_count: 512,
    created_at: new Date(Date.now() - 7200000).toISOString(),
    updated_at: new Date(Date.now() - 7200000).toISOString(),
  },
]

export default function LiveFeed() {
  const [npcs, setNpcs] = useState<NPC[]>([])
  const [index, setIndex] = useState(0)

  useEffect(() => {
    setNpcs(SAMPLE_NPCS)
  }, [])

  const next = () => {
    setIndex((prev) => (prev + 1) % npcs.length)
  }

  const prev = () => {
    setIndex((prev) => (prev - 1 + npcs.length) % npcs.length)
  }

  const timeAgo = (date: string) => {
    const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
    if (seconds < 60) return `${seconds}s ago`
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
    return `${Math.floor(seconds / 86400)}d ago`
  }

  if (npcs.length === 0) return null

  const current = npcs[index]

  return (
    <div className="space-y-4">
      <h3 className="text-xl font-bold text-white">🔥 Just Minted</h3>

      <motion.div
        key={current.id}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        className="space-y-3"
      >
        {/* Spinning 3D preview */}
        <div className="relative h-48 rounded-lg overflow-hidden bg-dark-800 border border-glow-cyan border-opacity-30">
          <div className="absolute inset-0 bg-gradient-to-br from-glow-purple/20 to-transparent" />
          <div className="w-full h-full flex items-center justify-center">
            <motion.div
              animate={{ rotateY: 360 }}
              transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
              className="text-6xl"
            >
              🧙
            </motion.div>
          </div>
        </div>

        {/* Info */}
        <div className="space-y-2">
          <div>
            <h4 className="text-lg font-bold text-white">{current.name}</h4>
            <p className="text-sm text-glow-cyan">{current.description}</p>
          </div>

          <div className="flex items-center justify-between text-xs">
            <div className="flex gap-3">
              {current.world_sense.map((tag, i) => (
                <span key={i} className="px-2 py-1 rounded-full bg-glow-purple/20 text-glow-purple">
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-gray-400">
            <span>By Creator • {timeAgo(current.mint_timestamp!)}</span>
            {current.marketplace_price && (
              <span className="text-glow-emerald font-semibold">{current.marketplace_price} SUI</span>
            )}
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-2">
          <button
            onClick={prev}
            className="flex-1 py-2 px-3 rounded-lg bg-glow-purple bg-opacity-20 text-glow-purple hover:bg-opacity-40 transition text-sm font-semibold"
          >
            ← Prev
          </button>
          <button
            onClick={next}
            className="flex-1 py-2 px-3 rounded-lg bg-glow-cyan bg-opacity-20 text-glow-cyan hover:bg-opacity-40 transition text-sm font-semibold"
          >
            Next →
          </button>
        </div>
      </motion.div>
    </div>
  )
}
