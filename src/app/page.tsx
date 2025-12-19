'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import Leaderboard from '@/components/Leaderboard'
import LiveFeed from '@/components/LiveFeed'

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
}

export default function Home() {
  return (
    <main className="min-h-screen pt-20 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden px-4 py-20 md:py-32">
        {/* Background effects */}
        <div className="absolute inset-0 -z-10">
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-glow-purple/10 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-glow-cyan/10 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="space-y-6"
          >
            {/* Main headline */}
            <h1 className="text-5xl md:text-7xl font-black leading-tight">
              <span className="bg-gradient-to-r from-glow-purple via-glow-cyan to-glow-pink bg-clip-text text-transparent">
                Mint Your Living NPC
              </span>
              <br />
              <span className="text-4xl md:text-6xl text-white">in 19 Seconds</span>
            </h1>

            {/* Subheadline */}
            <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto">
              Create fully rigged 3D avatars with RAG AI brains, on-chain wallets, memories, and
              personalities. Own them forever on Sui.
            </p>

            {/* CTA */}
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/create"
                className="inline-block px-10 py-4 rounded-xl bg-gradient-to-r from-glow-purple to-glow-pink text-white font-bold text-lg hover:shadow-glow-purple transition duration-300"
              >
                ⚔️ Create Your Legend
              </Link>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-3 gap-4 md:gap-8 pt-12"
          >
            {[
              { label: 'NPCs Minted', value: '1,234' },
              { label: 'Total SUI Locked', value: '$52K' },
              { label: 'Active Creators', value: '487' },
            ].map((stat, idx) => (
              <motion.div
                key={idx}
                variants={item}
                className="p-4 rounded-lg bg-dark-800 border border-glow-purple border-opacity-30 hover:border-opacity-100 transition"
              >
                <div className="text-2xl md:text-3xl font-bold text-glow-cyan">{stat.value}</div>
                <div className="text-xs md:text-sm text-gray-400 mt-1">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Leaderboard Section */}
      <section className="px-4 py-20 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        >
          <h2 className="text-4xl font-bold text-white mb-4 text-center">🏆 Leaderboards</h2>
          <p className="text-center text-glow-cyan mb-12">
            See the most impressive NPCs on the network
          </p>
          <Leaderboard />
        </motion.div>
      </section>

      {/* Live Feed & Features */}
      <section className="px-4 py-20 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Features */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="space-y-4"
          >
            <h2 className="text-3xl font-bold text-white mb-8">✨ Features</h2>

            {[
              {
                icon: '🎨',
                title: 'AI Avatar Creator',
                desc: 'Powered by Ready Player Me',
              },
              {
                icon: '🧠',
                title: 'RAG AI Brain',
                desc: 'Memory + real-world awareness',
              },
              {
                icon: '⛓️',
                title: 'On-Chain NFT',
                desc: 'Permanent ownership on Sui',
              },
              {
                icon: '💬',
                title: 'Chat Interface',
                desc: 'Talk to your NPC anytime',
              },
              {
                icon: '🎮',
                title: 'Game Ready',
                desc: 'Import into Overworld, Cosmocadia',
              },
              {
                icon: '💰',
                title: 'Marketplace',
                desc: 'Buy, sell, trade NPCs',
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                whileHover={{ x: 8 }}
                className="p-4 rounded-lg bg-dark-800 border border-glow-purple border-opacity-20 hover:border-opacity-100 transition"
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl flex-shrink-0">{feature.icon}</span>
                  <div>
                    <h3 className="font-bold text-white">{feature.title}</h3>
                    <p className="text-sm text-gray-400">{feature.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Live Feed */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
            className="lg:col-span-2"
          >
            <LiveFeed />
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="px-4 py-20 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
          className="rounded-2xl overflow-hidden bg-gradient-to-br from-glow-purple/20 via-dark-800 to-glow-pink/20 border-2 border-glow-purple border-opacity-50 p-12 text-center space-y-6"
        >
          <h2 className="text-4xl font-bold text-white">Ready to Create?</h2>
          <p className="text-glow-cyan text-lg">
            Your legendary NPC awaits. Mint it in under 20 seconds.
          </p>

          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
            <Link
              href="/create"
              className="inline-block px-12 py-4 rounded-xl bg-gradient-to-r from-glow-cyan to-glow-emerald text-white font-bold text-lg hover:shadow-glow-cyan transition"
            >
              Start Creating Now →
            </Link>
          </motion.div>
        </motion.div>
      </section>
    </main>
  )
}
