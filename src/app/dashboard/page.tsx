'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import NPCCard from '@/components/NPCCard'
import { NPC } from '@/lib/supabase'
import { useSuiWallet } from '@/hooks/useSuiWallet'

const SAMPLE_USER_NPCS: NPC[] = [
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
    creator_id: 'user1',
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
]

export default function DashboardPage() {
  const { connected, address } = useSuiWallet()
  const [npcs, setNpcs] = useState<NPC[]>([])
  const [selectedNpc, setSelectedNpc] = useState<NPC | null>(null)
  const [chatMessage, setChatMessage] = useState('')
  const [chatHistory, setChatHistory] = useState<{ sender: 'user' | 'npc'; message: string }[]>([])

  useEffect(() => {
    if (connected && address) {
      // Load user's NPCs
      setNpcs(SAMPLE_USER_NPCS)
    }
  }, [connected, address])

  const handleChat = () => {
    if (!chatMessage.trim() || !selectedNpc) return

    // Add user message
    setChatHistory([...chatHistory, { sender: 'user', message: chatMessage }])
    setChatMessage('')

    // Simulate NPC response
    setTimeout(() => {
      const responses = [
        `${selectedNpc.name}: That's interesting! I think about that sometimes too.`,
        `${selectedNpc.name}: You know, my personality is ${selectedNpc.personality.chatty}% chatty, so I enjoy this conversation.`,
        `${selectedNpc.name}: I've had ${selectedNpc.interaction_count} conversations like this one!`,
        `${selectedNpc.name}: My secrets might relate to what you just asked... 🤔`,
      ]
      const response = responses[Math.floor(Math.random() * responses.length)]
      setChatHistory((prev) => [...prev, { sender: 'npc', message: response }])
    }, 500)
  }

  if (!connected) {
    return (
      <main className="min-h-screen pt-20 pb-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-xl bg-dark-800 border-2 border-glow-cyan border-opacity-30 p-12 text-center space-y-6"
          >
            <h2 className="text-3xl font-bold text-white">Connect Your Wallet</h2>
            <p className="text-glow-cyan">Sign in with your Sui wallet to view your NPCs</p>
            <button className="inline-block px-8 py-3 rounded-lg bg-gradient-to-r from-glow-cyan to-glow-emerald text-white font-bold hover:shadow-glow-cyan transition">
              Open Header to Connect
            </button>
          </motion.div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen pt-20 pb-20 px-4">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-5xl font-bold text-white mb-2">My NPCs</h1>
          <p className="text-glow-cyan">
            You have {npcs.length} living NPCs in your collection
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* NPC Grid */}
          <div className="lg:col-span-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {npcs.map((npc) => (
                <motion.div
                  key={npc.id}
                  onClick={() => setSelectedNpc(npc)}
                  whileHover={{ scale: 1.02 }}
                  className={`cursor-pointer ${
                    selectedNpc?.id === npc.id
                      ? 'ring-2 ring-glow-cyan'
                      : ''
                  } rounded-xl overflow-hidden`}
                >
                  <NPCCard
                    npc={npc}
                    variant="small"
                    onEdit={() => alert('Edit feature coming soon')}
                    onList={() => alert('List on marketplace feature coming soon')}
                  />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Chat Panel */}
          {selectedNpc && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="rounded-xl overflow-hidden bg-dark-800 border border-glow-purple border-opacity-30 flex flex-col h-fit sticky top-24"
            >
              {/* NPC Header */}
              <div className="p-4 border-b border-glow-purple border-opacity-20">
                <h3 className="font-bold text-white text-lg">{selectedNpc.name}</h3>
                <p className="text-sm text-glow-cyan">{selectedNpc.description}</p>
              </div>

              {/* Chat History */}
              <div className="flex-1 p-4 space-y-3 h-80 overflow-y-auto">
                {chatHistory.length === 0 ? (
                  <div className="text-center text-gray-400 text-sm py-8">
                    <p>👋 Say hello to {selectedNpc.name}!</p>
                  </div>
                ) : (
                  chatHistory.map((msg, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-xs px-4 py-2 rounded-lg text-sm ${
                          msg.sender === 'user'
                            ? 'bg-glow-purple text-white'
                            : 'bg-dark-700 text-glow-cyan'
                        }`}
                      >
                        {msg.message}
                      </div>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Chat Input */}
              <div className="p-4 border-t border-glow-purple border-opacity-20 space-y-2">
                <input
                  type="text"
                  value={chatMessage}
                  onChange={(e) => setChatMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleChat()}
                  placeholder="Say something..."
                  className="w-full px-3 py-2 rounded-lg bg-dark-700 border border-glow-cyan border-opacity-30 text-white placeholder-gray-500 focus:outline-none focus:border-glow-cyan focus:border-opacity-100 text-sm"
                />
                <motion.button
                  onClick={handleChat}
                  disabled={!chatMessage.trim()}
                  whileHover={{ scale: 1.05 }}
                  className={`w-full py-2 px-3 rounded-lg font-semibold text-sm transition ${
                    chatMessage.trim()
                      ? 'bg-gradient-to-r from-glow-cyan to-glow-emerald text-white hover:shadow-glow-cyan'
                      : 'bg-dark-700 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  Send 💬
                </motion.button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </main>
  )
}
