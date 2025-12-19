'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import NPCCard from '@/components/NPCCard'
import { NPC } from '@/lib/supabase'

const MARKETPLACE_NPCS: NPC[] = [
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
  {
    id: '4',
    creator_id: 'user4',
    name: 'Cryptodragon',
    description: 'Wise dragon obsessed with blockchain',
    avatar_url: 'https://avatars.readyplayerme.com/4.png',
    animation_urls: [],
    personality: { friendly: 40, chatty: 60, genius: 98 },
    world_sense: ['Crypto Whisperer'],
    secrets: 'Knows the true price of everything',
    sui_object_id: '0xdef1234567890abc',
    mint_timestamp: new Date(Date.now() - 10800000).toISOString(),
    wallet_address: '0xabcd...',
    transaction_digest: 'txn_126',
    marketplace_price: 0.12,
    is_listed: true,
    interaction_count: 892,
    created_at: new Date(Date.now() - 10800000).toISOString(),
    updated_at: new Date(Date.now() - 10800000).toISOString(),
  },
]

export default function MarketplacePage() {
  const [npcs, setNpcs] = useState<NPC[]>([])
  const [sortBy, setSortBy] = useState<'price' | 'popular' | 'recent'>('recent')
  const [filterSense, setFilterSense] = useState<string>('all')

  useEffect(() => {
    let filtered = [...MARKETPLACE_NPCS]

    if (filterSense !== 'all') {
      filtered = filtered.filter((npc) => npc.world_sense.includes(filterSense))
    }

    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'price':
          return (a.marketplace_price || 0) - (b.marketplace_price || 0)
        case 'popular':
          return b.interaction_count - a.interaction_count
        case 'recent':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })

    setNpcs(filtered)
  }, [sortBy, filterSense])

  const WORLD_SENSES = ['News Junkie', 'Crypto Whisperer', 'Sports Sage', 'Weather Oracle']

  return (
    <main className="min-h-screen pt-20 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-5xl font-bold text-white mb-2">Marketplace</h1>
          <p className="text-glow-cyan">
            Discover and trade NPCs with unique personalities and abilities
          </p>
        </motion.div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="mb-8 space-y-4"
        >
          {/* Sort */}
          <div className="flex flex-wrap gap-4 items-center">
            <span className="font-semibold text-white text-sm">Sort:</span>
            {(['recent', 'popular', 'price'] as const).map((option) => (
              <motion.button
                key={option}
                onClick={() => setSortBy(option)}
                className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
                  sortBy === option
                    ? 'bg-glow-purple text-white'
                    : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
                }`}
                whileHover={{ scale: 1.05 }}
              >
                {option === 'recent'
                  ? '🕐 Recent'
                  : option === 'popular'
                    ? '🔥 Popular'
                    : '💰 Price'}
              </motion.button>
            ))}
          </div>

          {/* World Sense Filter */}
          <div className="flex flex-wrap gap-4 items-center">
            <span className="font-semibold text-white text-sm">World Sense:</span>
            <motion.button
              onClick={() => setFilterSense('all')}
              className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
                filterSense === 'all'
                  ? 'bg-glow-cyan text-dark-900'
                  : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
              }`}
              whileHover={{ scale: 1.05 }}
            >
              All
            </motion.button>
            {WORLD_SENSES.map((sense) => (
              <motion.button
                key={sense}
                onClick={() => setFilterSense(sense)}
                className={`px-4 py-2 rounded-lg font-semibold text-sm transition ${
                  filterSense === sense
                    ? 'bg-glow-cyan text-dark-900'
                    : 'bg-dark-700 text-gray-300 hover:bg-dark-600'
                }`}
                whileHover={{ scale: 1.05 }}
              >
                {sense}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* NPCs Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {npcs.map((npc, idx) => (
            <motion.div
              key={npc.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <div className="relative">
                <NPCCard npc={npc} variant="large" />

                {/* Buy button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  className="absolute bottom-4 left-4 right-4 py-2 px-4 rounded-lg bg-gradient-to-r from-glow-cyan to-glow-emerald text-white font-bold text-sm hover:shadow-glow-cyan transition"
                >
                  Buy for {npc.marketplace_price} SUI
                </motion.button>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Empty state */}
        {npcs.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-20"
          >
            <p className="text-2xl font-bold text-gray-400">
              No NPCs found with those filters
            </p>
          </motion.div>
        )}
      </div>
    </main>
  )
}
